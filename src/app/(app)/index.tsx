import React, { useEffect, useState } from 'react';
import { DeviceEventEmitter, Linking, StyleSheet } from 'react-native';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
} from 'react-native-vision-camera';

import { Button, FocusAwareStatusBar, Text, View } from '@/components/ui';
import { usePoopDetector } from '@/lib/hooks';

export default function Home() {
  const { hasPermission, requestPermission } = useCameraPermission();
  const device = useCameraDevice('back');
  const { frameProcessor, isModelLoaded, modelError } = usePoopDetector();
  const [detectionResult, setDetectionResult] = useState<string>('Waiting...');

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission, requestPermission]);

  useEffect(() => {
    const sub = DeviceEventEmitter.addListener('onPoopDetected', (data) => {
      // Assuming data is an array-like object
      const info = Array.isArray(data)
        ? `Array[${data.length}]`
        : typeof data;
      setDetectionResult(`Result: ${info}`);
    });
    const errSub = DeviceEventEmitter.addListener(
      'onPoopDetectionError',
      (err) => {
        setDetectionResult(`Error: ${err}`);
      }
    );
    return () => {
      sub.remove();
      errSub.remove();
    };
  }, []);

  if (!hasPermission) {
    return (
      <View className="flex-1 items-center justify-center p-4">
        <Text className="mb-4 text-center text-lg">
          Camera permission is required to use this app.
        </Text>
        <Button label="Grant Permission" onPress={requestPermission} />
        <Button
          label="Open Settings"
          variant="outline"
          className="mt-4"
          onPress={() => Linking.openSettings()}
        />
      </View>
    );
  }

  if (device == null) {
    return (
      <View className="flex-1 items-center justify-center">
        <Text className="text-lg">No Camera Device Found</Text>
      </View>
    );
  }

  return (
    <View className="flex-1">
      <FocusAwareStatusBar />
      <Camera
        style={StyleSheet.absoluteFill}
        device={device}
        isActive={true}
        pixelFormat="yuv"
        frameProcessor={frameProcessor}
      />
      <View className="absolute bottom-10 left-0 right-0 items-center px-4">
        <View className="rounded-lg bg-black/60 p-4">
          <Text className="font-bold text-white">
            Model: {isModelLoaded ? 'Loaded' : 'Loading...'}
          </Text>
          {modelError && (
            <Text className="font-bold text-red-500">Error: {modelError}</Text>
          )}
          <Text className="text-white">{detectionResult}</Text>
        </View>
      </View>
    </View>
  );
}
