import { MMKVLoader } from 'react-native-mmkv-storage';
import { LogMessage } from '../types/LogMessage';
import { Platform } from 'react-native';
import RNFS from 'react-native-fs';

const disableIosBackup = () => {
  if (Platform.OS === 'ios') {
    RNFS.mkdir(RNFS.LibraryDirectoryPath + '/mmkv', {
      NSURLIsExcludedFromBackupKey: true,
    });
  }
};

const factory = () => {
  const MMKV_LOG = new MMKVLoader()
    .withInstanceID('logs')
    .initialize();

  const MMKV = new MMKVLoader()
    .withInstanceID('random')
    .initialize();

  disableIosBackup();

  return {
    addLogEntry: (date: string, payload: LogMessage) => {
      MMKV_LOG.setMap(date, payload);
    },
    getLogEntries: async (): Promise<Array<[key: string, message: LogMessage]>> => {
      const logEntries = await MMKV_LOG.indexer.maps.getAll();
      return logEntries as [];
    },
    cleanLogEntries: () => {
      MMKV_LOG.clearStore();
      MMKV_LOG.clearMemoryCache();
    },
    cleanLogEntry: (key: string) => {
      MMKV_LOG.removeItem(key);
    },
    createToken: () => {
      MMKV.setMap("TOKEN", { accessToken: "123123123" })
    },
    deleteToken: () => {
      MMKV.removeItem("TOKEN");
    },
    getToken: () => {
      return MMKV.getMap("TOKEN");
    },
    createInfo: () => {
      MMKV.setMap("Info", { someInfo: "123123123" })
    },
    deleteInfo: () => {
      MMKV.removeItem("Info");
    },
    getInfo: () => {
      return MMKV.getMap("Info");
    },
    clearRegularStorage: () => {
      MMKV.clearStore();
      MMKV.clearMemoryCache();
    }
  }
}

export default factory();

