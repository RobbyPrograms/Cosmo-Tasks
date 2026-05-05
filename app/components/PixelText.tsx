import type { ReactNode } from 'react';
import { Text, type TextProps, type TextStyle } from 'react-native';
import { FONT_DISPLAY } from '../fonts';

type Props = TextProps & {
  children: ReactNode;
};

const base: TextStyle = {
  fontFamily: FONT_DISPLAY,
  color: '#c8d8ff',
};

export function PixelText({ style, children, ...rest }: Props) {
  return (
    <Text style={[base, style]} allowFontScaling={false} {...rest}>
      {children}
    </Text>
  );
}
