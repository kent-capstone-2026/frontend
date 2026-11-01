import type { ReactNode } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';
import { useTheme } from '../../theme';
import { usePressState } from '../internal/usePressState';
import { Text } from '../typography/Text';

export type TableRowData = Record<string, string>;

export interface TableColumn {
  title: string;
  dataIndex: string;
  key: string;
  render?: (value: string, row: TableRowData, index: number) => ReactNode;
}

export interface TableProps {
  columns: TableColumn[];
  dataSource: TableRowData[];
  onRowPress?: (row: TableRowData) => void;
  style?: StyleProp<ViewStyle>;
}

function TableRow({
  columns,
  row,
  rowIndex,
  onPress,
  isLast,
}: {
  columns: TableColumn[];
  row: TableRowData;
  rowIndex: number;
  onPress?: (row: TableRowData) => void;
  isLast: boolean;
}) {
  const t = useTheme();
  const { hovered, pressed, handlers } = usePressState(!onPress);
  const cells = columns.map((column) => {
    const value = row[column.dataIndex] ?? '-';
    return (
      <View key={column.key} style={{ flex: 1, minWidth: 0 }}>
        {column.render ? (
          column.render(value, row, rowIndex)
        ) : (
          <Text variant="bodySm" numberOfLines={1} style={{ color: t.colors.text.body }}>
            {value}
          </Text>
        )}
      </View>
    );
  });
  const rowStyle = {
    minHeight: 48,
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: isLast ? 0 : t.layout.borderWidth,
    borderBottomColor: t.colors.border.subtle,
    backgroundColor: pressed || hovered ? t.colors.surface.sunken : t.colors.surface.card,
  };

  if (!onPress) {
    return <View style={rowStyle}>{cells}</View>;
  }

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => onPress(row)}
      {...handlers}
      style={rowStyle}
    >
      {cells}
    </Pressable>
  );
}

export function Table({ columns, dataSource, onRowPress, style }: TableProps) {
  const t = useTheme();

  return (
    <View
      style={[
        {
          overflow: 'hidden',
          borderWidth: t.layout.borderWidth,
          borderColor: t.colors.border.default,
          borderRadius: t.radius.lg,
          backgroundColor: t.colors.surface.card,
        },
        style,
      ]}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 16,
          paddingVertical: 12,
          backgroundColor: t.colors.surface.sunken,
          borderBottomWidth: t.layout.borderWidth,
          borderBottomColor: t.colors.border.default,
        }}
      >
        {columns.map((column) => (
          <View key={column.key} style={{ flex: 1, minWidth: 0 }}>
            <Text variant="eyebrow" numberOfLines={1} style={{ color: t.colors.text.muted }}>
              {column.title}
            </Text>
          </View>
        ))}
      </View>
      {dataSource.map((row, rowIndex) => (
        <TableRow
          key={row.key ?? String(rowIndex)}
          columns={columns}
          row={row}
          rowIndex={rowIndex}
          onPress={onRowPress}
          isLast={rowIndex === dataSource.length - 1}
        />
      ))}
    </View>
  );
}
