import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  Alert,
  Image,
} from 'react-native';
import {
  Card,
  Title,
  Text,
  TextInput,
  Button,
  SegmentedButtons,
  Chip,
} from 'react-native-paper';
import { Crypto } from '../types';
import api from '../services/api';

interface Props {
  route: any;
  navigation: any;
}

export const TradeScreen: React.FC<Props> = ({ route, navigation }) => {
  const { crypto }: { crypto: Crypto } = route.params;
  const [tradeType, setTradeType] = useState<'buy' | 'sell'>('buy');
  const [quantity, setQuantity] = useState('');
  const [loading, setLoading] = useState(false);

  const formatCurrency = (value: number) => {
    return `$${value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatPercentage = (value: number) => {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(2)}%`;
  };

  const calculateTotal = () => {
    const qty = parseFloat(quantity) || 0;
    return qty * crypto.currentPrice;
  };

  const handleTrade = async () => {
    const qty = parseFloat(quantity);

    if (!qty || qty <= 0) {
      Alert.alert('Error', 'Please enter a valid quantity');
      return;
    }

    setLoading(true);
    try {
      let response;
      if (tradeType === 'buy') {
        response = await api.buyCrypto(crypto.symbol, qty);
        Alert.alert(
          'Purchase Successful!',
          `You bought ${qty} ${crypto.symbol} for ${formatCurrency(response.transaction.total)}`,
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      } else {
        response = await api.sellCrypto(crypto.symbol, qty);
        const profitLoss = response.profitLoss?.amount || 0;
        const message = profitLoss >= 0
          ? `Profit: ${formatCurrency(profitLoss)}`
          : `Loss: ${formatCurrency(Math.abs(profitLoss))}`;
        Alert.alert(
          'Sale Successful!',
          `You sold ${qty} ${crypto.symbol} for ${formatCurrency(response.transaction.total)}\n${message}`,
          [{ text: 'OK', onPress: () => navigation.goBack() }]
        );
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.error || 'Transaction failed';
      Alert.alert('Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      {/* Crypto Info Card */}
      <Card style={styles.card}>
        <Card.Content>
          <View style={styles.header}>
            {crypto.image && (
              <Image source={{ uri: crypto.image }} style={styles.icon} />
            )}
            <View style={styles.titleSection}>
              <Title style={styles.symbol}>{crypto.symbol}</Title>
              <Text style={styles.name}>{crypto.name}</Text>
            </View>
          </View>

          <View style={styles.priceSection}>
            <Text style={styles.label}>Current Price</Text>
            <Title style={styles.price}>{formatCurrency(crypto.currentPrice)}</Title>
            <Chip
              style={[
                styles.chip,
                crypto.priceChange24h >= 0 ? styles.profitChip : styles.lossChip,
              ]}
            >
              {formatPercentage(crypto.priceChange24h)} (24h)
            </Chip>
          </View>
        </Card.Content>
      </Card>

      {/* Trade Card */}
      <Card style={styles.card}>
        <Card.Content>
          <SegmentedButtons
            value={tradeType}
            onValueChange={(value) => setTradeType(value as 'buy' | 'sell')}
            buttons={[
              { value: 'buy', label: 'Buy', icon: 'arrow-up' },
              { value: 'sell', label: 'Sell', icon: 'arrow-down' },
            ]}
            style={styles.segmentedButtons}
          />

          <TextInput
            label="Quantity"
            value={quantity}
            onChangeText={setQuantity}
            mode="outlined"
            keyboardType="decimal-pad"
            style={styles.input}
            left={<TextInput.Icon icon="bitcoin" />}
          />

          <View style={styles.totalSection}>
            <Text style={styles.label}>Total Amount</Text>
            <Title style={styles.totalValue}>{formatCurrency(calculateTotal())}</Title>
          </View>

          <Button
            mode="contained"
            onPress={handleTrade}
            loading={loading}
            disabled={loading || !quantity}
            style={[
              styles.button,
              tradeType === 'buy' ? styles.buyButton : styles.sellButton,
            ]}
            buttonColor={tradeType === 'buy' ? '#4caf50' : '#f44336'}
          >
            {tradeType === 'buy' ? 'Buy' : 'Sell'} {crypto.symbol}
          </Button>
        </Card.Content>
      </Card>

      {/* Market Stats Card */}
      <Card style={styles.card}>
        <Card.Content>
          <Title style={styles.statsTitle}>Market Stats</Title>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Market Cap</Text>
            <Text style={styles.statValue}>{formatCurrency(crypto.marketCap)}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>24h Volume</Text>
            <Text style={styles.statValue}>{formatCurrency(crypto.volume)}</Text>
          </View>
        </Card.Content>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  card: {
    margin: 16,
    elevation: 4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  icon: {
    width: 50,
    height: 50,
    marginRight: 16,
  },
  titleSection: {
    flex: 1,
  },
  symbol: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  name: {
    fontSize: 14,
    color: '#666',
  },
  priceSection: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  label: {
    fontSize: 14,
    color: '#666',
  },
  price: {
    fontSize: 32,
    fontWeight: 'bold',
    marginTop: 8,
  },
  chip: {
    marginTop: 8,
  },
  profitChip: {
    backgroundColor: '#e8f5e9',
  },
  lossChip: {
    backgroundColor: '#ffebee',
  },
  segmentedButtons: {
    marginBottom: 16,
  },
  input: {
    marginBottom: 16,
  },
  totalSection: {
    alignItems: 'center',
    paddingVertical: 16,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    marginBottom: 16,
  },
  totalValue: {
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 4,
  },
  button: {
    paddingVertical: 6,
  },
  buyButton: {},
  sellButton: {},
  statsTitle: {
    fontSize: 18,
    marginBottom: 16,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
  },
  statValue: {
    fontSize: 14,
    fontWeight: '600',
  },
});
