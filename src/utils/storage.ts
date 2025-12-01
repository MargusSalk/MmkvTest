import { MMKVLoader } from 'react-native-mmkv-storage';

// Initialize MMKV instances
export const MMKV_LOG = new MMKVLoader()
  .withInstanceID('logs')
  .initialize();

export const MMKV_INSTANCE = new MMKVLoader()
  .withInstanceID('default')
  .initialize();
