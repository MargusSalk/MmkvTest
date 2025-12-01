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
  }
}

export default factory();

