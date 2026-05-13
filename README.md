import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function VentasTab() {
  return (
    <SafeAreaView className="flex-1 bg-white dark:bg-gray-900">
      <View className="flex-1 items-center justify-center p-6">
        <Text className="text-xl font-bold text-gray-900 dark:text-gray-100">Ventas</Text>
        <Text className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400">
          Esta pantalla se implementa en la Fase 2.{'\n'}
          Registrarás ventas por peso con cálculo automático de IVA mixto (CBT 1% / general 13%).
        </Text>
      </View>
    </SafeAreaView>
  );
}
