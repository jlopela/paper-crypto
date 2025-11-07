import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  RefreshControl,
  Alert,
  TouchableOpacity,
  Image,
} from 'react-native';
import {
  Searchbar,
  Card,
  Title,
  Text,
  ActivityIndicator,
  Chip,
} from 'react-native-paper';
import { Crypto } from '../types';
import api from '../services/api';

interface Props {
  navigation: any;
}

export const MarketScreen: React.FC<Props> = ({ navigation }) => {
  const [cryptos, setCryptos] = useState<Crypto[]>([]);
  const [filteredCryptos, setFilteredCryptos] = useState<Crypto[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchCryptos = async () => {
    try {
      const response = await api.getTopCryptos(100);
      setCryptos(response.data);
      setFilteredCryptos(response.data);
    } catch (error: any) {
      console.error('Error fetching cryptos:', error);
      Alert.alert('Error', 'Failed to load cryptocurrencies');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchCryptos();
  }, []);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchCryptos();
  }, []);

  const onSearch = (query: string) => {
    setSearchQuery(query);
    if (query.trim() === '') {
      setFilteredCryptos(cryptos);
    } else {
      const filtered = cryptos.filter(
        (crypto) =>
          crypto.name.toLowerCase().includes(query.toLowerCase()) ||
          crypto.symbol.toLowerCase().includes(query.toLowerCase())
      );
      setFilteredCryptos(filtered);
    }
  };

  const formatCurrency = (value: number) => {
    return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatPercentage = (value: number) => {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(2)}%`;
  };

  const renderCryptoItem = ({ item }: { item: Crypto }) => (
    <TouchableOpacity
      onPress={() => navigation.navigate('Trade', { crypto: item })}
    >
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.row}>
            <View style={styles.leftSection}>
              {item.image && (
                <Image source={{ uri: item.image }} style={styles.icon} />
              )}
              <View style={styles.nameSection}>
                <Title style={styles.symbol}>{item.symbol}</Title>
                <Text style={styles.name}>{item.name}</Text>
              </View>
            </View>
            <View style={styles.rightSection}>
              <Text style={styles.price}>{formatCurrency(item.currentPrice)}</Text>
              <Chip
                style={[
                  styles.chip,
                  item.priceChange24h >= 0 ? styles.profitChip : styles.lossChip,
                ]}
              >
                {formatPercentage(item.priceChange24h)}
              </Chip>
            </View>
          </View>
        </Card.Content>
      </Card>
    </TouchableOpacity>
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
      <Searchbar
        placeholder="Search cryptocurrencies"
        onChangeText={onSearch}
        value={searchQuery}
        style={styles.searchBar}
      />
      <FlatList
        data={filteredCryptos}
        renderItem={renderCryptoItem}
        keyExtractor={(item) => item.symbol}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        contentContainerStyle={styles.listContent}
      />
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
  searchBar: {
    margin: 16,
    elevation: 4,
  },
  listContent: {
    paddingBottom: 16,
  },
  card: {
    marginHorizontal: 16,
    marginBottom: 12,
    elevation: 2,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  icon: {
    width: 40,
    height: 40,
    marginRight: 12,
  },
  nameSection: {
    flex: 1,
  },
  symbol: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  name: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  rightSection: {
    alignItems: 'flex-end',
  },
  price: {
    fontSize: 16,
    fontWeight: '600',
  },
  chip: {
    marginTop: 4,
    height: 24,
  },
  profitChip: {
    backgroundColor: '#e8f5e9',
  },
  lossChip: {
    backgroundColor: '#ffebee',
  },
});
