import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Alert,
} from 'react-native';
import {
  Card,
  Title,
  Text,
  Button,
  ActivityIndicator,
  Chip,
  Divider,
} from 'react-native-paper';
import { Portfolio } from '../types';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export const PortfolioScreen: React.FC = () => {
  const [portfolio, setPortfolio] = useState<Portfolio | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { logout } = useAuth();

  const fetchPortfolio = async () => {
    try {
      const response = await api.getPortfolio();
      setPortfolio(response.data);
    } catch (error: any) {
      console.error('Error fetching portfolio:', error);
      Alert.alert('Error', 'Failed to load portfolio');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchPortfolio();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchPortfolio();
  }, []);

  const formatCurrency = (value: number) => {
    return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatPercentage = (value: string) => {
    const num = parseFloat(value);
    const sign = num >= 0 ? '+' : '';
    return `${sign}${value}%`;
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      {portfolio && (
        <>
          {/* Total Value Card */}
          <Card style={styles.card}>
            <Card.Content>
              <Text style={styles.label}>Total Portfolio Value</Text>
              <Title style={styles.totalValue}>{formatCurrency(portfolio.totalValue)}</Title>

              <View style={styles.row}>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Cash</Text>
                  <Text style={styles.statValue}>{formatCurrency(portfolio.cashBalance)}</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Invested</Text>
                  <Text style={styles.statValue}>
                    {formatCurrency(portfolio.totalPortfolioValue)}
                  </Text>
                </View>
              </View>

              <Divider style={styles.divider} />

              <View style={styles.row}>
                <View style={styles.statItem}>
                  <Text style={styles.statLabel}>Profit/Loss</Text>
                  <Text
                    style={[
                      styles.profitLoss,
                      portfolio.totalProfitLoss >= 0 ? styles.profit : styles.loss,
                    ]}
                  >
                    {formatCurrency(portfolio.totalProfitLoss)}
                  </Text>
                </View>
                <View style={styles.statItem}>
                  <Chip
                    style={[
                      styles.chip,
                      portfolio.totalProfitLoss >= 0 ? styles.profitChip : styles.lossChip,
                    ]}
                  >
                    {formatPercentage(portfolio.totalProfitLossPercentage)}
                  </Chip>
                </View>
              </View>
            </Card.Content>
          </Card>

          {/* Holdings */}
          <View style={styles.section}>
            <Title style={styles.sectionTitle}>Holdings</Title>
            {portfolio.holdings.length === 0 ? (
              <Card style={styles.card}>
                <Card.Content>
                  <Text style={styles.emptyText}>No holdings yet. Start trading!</Text>
                </Card.Content>
              </Card>
            ) : (
              portfolio.holdings.map((holding, index) => (
                <Card key={index} style={styles.holdingCard}>
                  <Card.Content>
                    <View style={styles.holdingHeader}>
                      <View>
                        <Title style={styles.holdingSymbol}>{holding.symbol}</Title>
                        <Text style={styles.holdingQuantity}>
                          {holding.quantity} @ {formatCurrency(holding.avgPurchasePrice)}
                        </Text>
                      </View>
                      <View style={styles.holdingRight}>
                        <Text style={styles.holdingValue}>
                          {formatCurrency(holding.currentValue)}
                        </Text>
                        <Chip
                          style={[
                            styles.smallChip,
                            holding.profitLoss >= 0 ? styles.profitChip : styles.lossChip,
                          ]}
                        >
                          {formatPercentage(holding.profitLossPercentage)}
                        </Chip>
                      </View>
                    </View>
                    <Text
                      style={[
                        styles.holdingProfitLoss,
                        holding.profitLoss >= 0 ? styles.profit : styles.loss,
                      ]}
                    >
                      {holding.profitLoss >= 0 ? '+' : ''}
                      {formatCurrency(holding.profitLoss)}
                    </Text>
                  </Card.Content>
                </Card>
              ))
            )}
          </View>

          <Button
            mode="outlined"
            onPress={logout}
            style={styles.logoutButton}
            icon="logout"
          >
            Logout
          </Button>
        </>
      )}
    </ScrollView>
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
  card: {
    margin: 16,
    elevation: 4,
  },
  label: {
    fontSize: 14,
    color: '#666',
  },
  totalValue: {
    fontSize: 36,
    fontWeight: 'bold',
    marginTop: 8,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  statItem: {
    flex: 1,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
  },
  statValue: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 4,
  },
  divider: {
    marginVertical: 16,
  },
  profitLoss: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 4,
  },
  profit: {
    color: '#4caf50',
  },
  loss: {
    color: '#f44336',
  },
  chip: {
    alignSelf: 'flex-start',
  },
  profitChip: {
    backgroundColor: '#e8f5e9',
  },
  lossChip: {
    backgroundColor: '#ffebee',
  },
  section: {
    marginTop: 8,
  },
  sectionTitle: {
    marginLeft: 16,
    marginBottom: 8,
    fontSize: 20,
  },
  holdingCard: {
    marginHorizontal: 16,
    marginBottom: 12,
    elevation: 2,
  },
  holdingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  holdingSymbol: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  holdingQuantity: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  holdingRight: {
    alignItems: 'flex-end',
  },
  holdingValue: {
    fontSize: 18,
    fontWeight: '600',
  },
  smallChip: {
    marginTop: 4,
    height: 24,
  },
  holdingProfitLoss: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
  },
  emptyText: {
    textAlign: 'center',
    color: '#666',
    fontSize: 16,
  },
  logoutButton: {
    margin: 16,
  },
});
