import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { LogMessage } from '../types/LogMessage';
import storage from '../utils/storage';
import { version as mmkvVersion } from 'react-native-mmkv-storage/package.json';

export const LogTestScreen = () => {
  const [logs, setLogs] = useState<Array<{ key: string; value: LogMessage }>>([]);
  const [loading, setLoading] = useState(false);

  console.log('logs', logs)

  const generateRandomLog = (): LogMessage => {
    const levels: Array<'info' | 'warn' | 'error' | 'debug'> = [
      'info',
      'warn',
      'error',
      'debug',
    ];
    const messages = [
      'User action performed',
      'Data synchronized',
      'Cache cleared',
      'Network request completed',
      'State updated',
      'Component mounted',
      'Permission granted',
      'Error caught and handled',
    ];

    return {
      timestamp: Date.now(),
      level: levels[Math.floor(Math.random() * levels.length)],
      message: messages[Math.floor(Math.random() * messages.length)],
      data: {
        userId: Math.floor(Math.random() * 10000),
        sessionId: Math.random().toString(36).substring(7),
        duration: Math.floor(Math.random() * 5000),
      },
    };
  };

  const addSingleLog = async () => {
    try {
      setLoading(true);
      const date = new Date().toISOString();
      const payload = generateRandomLog();

      storage.addLogEntry(date, payload);
      console.log('Single log added:', date, payload);

      await loadLogs();
    } catch (error) {
      console.error('Error adding single log:', error);
    } finally {
      setLoading(false);
    }
  };

  const addMultipleLogs = async (count: number = 5) => {
    try {
      setLoading(true);
      const entries: Array<{ date: string; payload: LogMessage }> = [];

      for (let i = 0; i < count; i++) {
        const date = new Date(Date.now() + i * 10).toISOString();
        const payload = generateRandomLog();
        entries.push({ date, payload });
      }

      for (const { date, payload } of entries) {
        storage.addLogEntry(date, payload);
      }

      console.log(`${count} logs added`);
      await loadLogs();
    } catch (error) {
      console.error('Error adding multiple logs:', error);
      Alert.alert('Error', `Failed to add logs: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  const loadLogs = async () => {
    try {
      const allMessages = await storage.getLogEntries();
      console.log('allMessages', allMessages)
      const loadedLogs: Array<{ key: string; value: LogMessage }> = [];

      for (const key of allMessages) {
        loadedLogs.push({ key: key[0], value: key[1] });
      }

      loadedLogs.sort(
        (a, b) => (b.value.timestamp || 0) - (a.value.timestamp || 0)
      );
      setLogs(loadedLogs);
    } catch (error) {
      console.error('Error loading logs:', error);
    }
  };

  const clearAllLogs = async () => {
    try {
      storage.cleanLogEntries();
      setLogs([]);
    } catch (error) {
      console.error('Error clearing logs:', error);
      Alert.alert('Error', `Failed to clear logs: ${error}`);
    }
  };

  React.useEffect(() => {
    loadLogs();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>MMKV Log Test Screen</Text>
      <Text style={styles.versionText}>react-native-mmkv-storage v{mmkvVersion}</Text>

      <View style={styles.buttonGroup}>
        <TouchableOpacity
          style={[styles.button, styles.primaryButton]}
          onPress={addSingleLog}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Add 1 Log</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.primaryButton]}
          onPress={() => addMultipleLogs(5)}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Add 5 Logs</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.primaryButton]}
          onPress={() => addMultipleLogs(10)}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>Add 10 Logs</Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.dangerButton]}
          onPress={clearAllLogs}
          disabled={loading}
        >
          <Text style={styles.buttonText}>Clear All</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.statsContainer}>
        <Text style={styles.statsText}>Total Logs: {logs.length}</Text>
      </View>

      <ScrollView style={styles.logsContainer}>
        {logs.length === 0 ? (
          <Text style={styles.emptyText}>No logs yet. Add some to get started!</Text>
        ) : (
          logs.map((entry, index) => (
            <View key={index} style={styles.logEntry}>
              <View style={styles.logHeader}>
                <Text
                  style={[
                    styles.logLevel,
                    {
                      color: getLevelColor(entry.value.level),
                    },
                  ]}
                >
                  [{entry?.value?.level?.toUpperCase()}]
                </Text>
                <Text style={styles.logTime}>
                  {new Date(entry.value.timestamp).toLocaleTimeString()}
                </Text>
              </View>
              <Text style={styles.logMessage}>{entry.value.message}</Text>
              {entry.value.data && (
                <Text style={styles.logData}>
                  {JSON.stringify(entry.value.data, null, 2)}
                </Text>
              )}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
};

const getLevelColor = (
  level: 'info' | 'warn' | 'error' | 'debug'
): string => {
  switch (level) {
    case 'info':
      return '#0066cc';
    case 'warn':
      return '#ff9900';
    case 'error':
      return '#cc0000';
    case 'debug':
      return '#666666';
    default:
      return '#000000';
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    gap: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
    color: '#000',
  },
  versionText: {
    fontSize: 12,
    color: '#666',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  buttonGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: 16,
  },
  button: {
    minWidth: '45%',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButton: {
    backgroundColor: '#007AFF',
  },
  dangerButton: {
    backgroundColor: '#FF3B30',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  statsContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#fff',
    marginHorizontal: 16,
    borderRadius: 8,
  },
  statsText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  logsContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  logEntry: {
    backgroundColor: '#fff',
    padding: 12,
    marginBottom: 8,
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#007AFF',
  },
  logHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 12,
  },
  logLevel: {
    fontWeight: 'bold',
    fontSize: 12,
  },
  logTime: {
    fontSize: 12,
    color: '#666',
  },
  logMessage: {
    fontSize: 14,
    color: '#000',
    fontWeight: '500',
    marginBottom: 8,
  },
  logData: {
    fontSize: 11,
    color: '#666',
    fontFamily: 'Courier',
    backgroundColor: '#f9f9f9',
    padding: 8,
    borderRadius: 4,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    fontSize: 16,
    marginTop: 40,
  },
});
