import type { ReactNode } from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';
import { FONT_MONO } from '../fonts';

type Props = TextProps & {
  children: ReactNode;
  caps?: boolean;
};

const base: TextStyle = {
  fontFamily: FONT_MONO,
  color: '#c8d8ff',
};

export function MonoText({ style, caps, children, ...rest }: Props) {
  const letter = caps ? { letterSpacing: 2 } : undefined;
  return (
    <Text
      style={[base, letter, caps && { textTransform: 'uppercase' as const }, style]}
      allowFontScaling={false}
      {...rest}
    >
      {children}
    </Text>
  );
}
