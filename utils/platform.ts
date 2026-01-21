export type DeviceType = 'android' | 'ios' | 'desktop';

export const getDeviceType = (): DeviceType => {
  const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera;

  // Simple detection logic
  if (/android/i.test(userAgent)) {
    return 'android';
  }

  // iOS detection
  if (/iPad|iPhone|iPod/.test(userAgent) && !(window as any).MSStream) {
    return 'ios';
  }

  return 'desktop';
};