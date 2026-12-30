import { Flex, Stack, Text } from "@sanity/ui";
import type { StringInputProps, TextInputProps } from "sanity";

// Text field with a live character count under it ("42 / 60"), turning orange past the limit
// Google shows. The limit comes from the field's options.maxLength; the field's own validation
// still gives the warning message.
export function CharCounterInput(props: StringInputProps | TextInputProps) {
  const max = (props.schemaType.options as { maxLength?: number } | undefined)?.maxLength;
  const length = (props.value ?? "").length;
  const over = max !== undefined && length > max;
  return (
    <Stack space={2}>
      {props.renderDefault(props)}
      {max !== undefined && (
        <Flex justify="flex-end">
          <Text size={1} muted={!over} style={over ? { color: "var(--card-badge-caution-fg-color, #c2410c)" } : undefined}>
            {length} / {max}
          </Text>
        </Flex>
      )}
    </Stack>
  );
}
