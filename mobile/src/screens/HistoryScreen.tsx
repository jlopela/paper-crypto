import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
  Alert,
} from 'react-native';
import {
  Card,
  Title,
  Text,
  ActivityIndicator,
  Chip,
} from 'react-native-paper';
import { Transaction } from '../types';
import api from '../services/api';

export const HistoryScreen: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchHistory = async () => {
    try {
      const response = await api.getTransactionHistory(50);
      setTransactions(response.data);
    } catch (error: any) {
      console.error('Error fetching history:', error);
      Alert.alert('Error', 'Failed to load transaction history');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchHistory();
  }, []);

  const formatCurrency = (value: number) => {
    return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderTransaction = ({ item }: { item: Transaction }) => (
    <Card style={styles.card}>
      <Card.Content>
        <View style={styles.row}>
          <View style={styles.leftSection}>
            <View style={styles.typeChip}>
              <Chip
                style={[
                  styles.chip,
                  item.type === 'buy' ? styles.buyChip : styles.sellChip,
                ]}
              >
                {item.type.toUpperCase()}
              </Chip>
              <Title style={styles.symbol}>{item.symbol}</Title>
            </View>
            <Text style={styles.date}>{formatDate(item.date)}</Text>
          </View>
          <View style={styles.rightSection}>
            <Text style={styles.quantity}>{item.quantity} @ {formatCurrency(item.price)}</Text>
            <Title style={[
              styles.total,
              item.type === 'buy' ? styles.expense : styles.income,
            ]}>
              {item.type === 'buy' ? '-' : '+'}{formatCurrency(item.total)}
            </Title>
          </View>
        </View>
      </Card.Content>
    </Card>
  );

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {transactions.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>No transactions yet</Text>
          <Text style={styles.emptySubtext}>Start trading to see your history here</Text>
        </View>
      ) : (
        <FlatList
          data={transactions}
          renderItem={renderTransaction}
          keyExtractor={(item) => item.id.toString()}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#666',
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  listContent: {
    padding: 16,
  },
  card: {
    marginBottom: 12,
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  leftSection: {
    flex: 1,
  },
  typeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  chip: {
    marginRight: 8,
    height: 24,
  },
  buyChip: {
    backgroundColor: '#e8f5e9',
  },
  sellChip: {
    backgroundColor: '#ffebee',
  },
  symbol: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  date: {
    fontSize: 12,
    color: '#666',
  },
  rightSection: {
    alignItems: 'flex-end',
  },
  quantity: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  total: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  expense: {
    color: '#f44336',
  },
  income: {
    color: '#4caf50',
  },
});
