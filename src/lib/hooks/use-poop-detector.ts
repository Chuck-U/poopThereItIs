import { DeviceEventEmitter, Platform } from 'react-native';
import { useTensorflowModel } from 'react-native-fast-tflite';
import type { Frame } from 'react-native-vision-camera';
import { runAsync, useFrameProcessor } from 'react-native-vision-camera';
import { Worklets } from 'react-native-worklets-core';
import { useResizePlugin } from 'vision-camera-resize-plugin';

// Mock for web or unsupported platforms
const usePoopDetectorStub = () => ({
  frameProcessor: undefined,
  isModelLoaded: false,
  modelError: 'Web not supported',
});

export const usePoopDetector =
  Platform.OS === 'web'
    ? usePoopDetectorStub
    : () => {
        const { resize } = useResizePlugin();
        // Using require to load the model asset
        // Ensure assets/poop_model.tflite exists
        const modelAsset = require('../../../assets/poop_model.tflite');
        const plugin = useTensorflowModel(modelAsset);

        const notifyResult = Worklets.createRunOnJS((result: any) => {
          DeviceEventEmitter.emit('onPoopDetected', result);
        });

        const notifyError = Worklets.createRunOnJS((error: string) => {
          console.error('Frame Processing Error:', error);
          DeviceEventEmitter.emit('onPoopDetectionError', error);
        });

        const frameProcessor = useFrameProcessor(
          (frame: Frame) => {
            'worklet';
            if (plugin.model == null) {
              return;
            }

            // Offload heavy processing to a background thread so we don't drop camera frames
            runAsync(frame, () => {
              'worklet';
              try {
                // 1. Resize frame to model input size (example: 320x320)
                // The resize plugin converts the YUV frame to RGB and resizes it
                // This is crucial as TFLite models typically expect small RGB inputs
                const resized = resize(frame, {
                  scale: {
                    width: 320,
                    height: 320,
                  },
                  pixelFormat: 'rgb',
                  dataType: 'uint8',
                });

                // 2. Run inference
                // runSync is used here because we are already inside the async context provided by runAsync.
                // The model takes the resized buffer as input and returns the output tensors.
                const output = plugin.model.runSync([resized]);

                // 3. Emit result
                // We pass the output back to the JS thread to update the UI
                notifyResult(output);
              } catch (error) {
                // 4. Fail gracefully
                const message =
                  error instanceof Error ? error.message : 'Unknown error';
                notifyError(message);
              }
            });
          },
          [plugin.model, resize]
        );

        return {
          frameProcessor,
          isModelLoaded: plugin.state === 'loaded',
          modelError: plugin.state === 'error' ? 'Failed to load model' : null,
        };
      };
