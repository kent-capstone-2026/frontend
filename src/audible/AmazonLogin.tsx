/**
 * Amazon sign-in for linking Audible, web version. The sign-in has to happen on Amazon's own
 * page and ends on an Amazon address (…/ap/maplanding?…) that a browser tab cannot report back
 * to us, so on web the user opens the tab, signs in, and pastes the final address here.
 * (Native builds use AmazonLogin.native.tsx, which intercepts that address in a WebView.)
 */
import { useState } from "react";
import { Linking, View } from "react-native";

import { Button, Card, Input, Text } from "@/ui";

export type AmazonLoginProps = {
  url: string;
  /** Called with the Amazon address the sign-in ended on (or a pasted code). */
  onRedirect: (redirectUrl: string) => void;
  onCancel: () => void;
  busy?: boolean;
  error?: string | null;
};

export function AmazonLogin({ url, onRedirect, onCancel, busy, error }: AmazonLoginProps) {
  const [opened, setOpened] = useState(false);
  const [pasted, setPasted] = useState("");

  return (
    <Card variant="outline">
      <Text variant="eyebrow">Step 1</Text>
      <Text variant="h3">Sign in on Amazon</Text>
      <Text color="muted" style={{ marginTop: 6 }}>
        A new tab opens on amazon.com. Sign in there as you would in the Audible app; your password stays with Amazon.
      </Text>
      <Button
        icon="external-link"
        style={{ alignSelf: "flex-start", marginTop: 12 }}
        onPress={() => {
          setOpened(true);
          Linking.openURL(url);
        }}
      >
        {opened ? "Open the sign-in again" : "Open Amazon sign-in"}
      </Button>

      <View style={{ marginTop: 24 }}>
        <Text variant="eyebrow">Step 2</Text>
        <Text variant="h3">Paste the address you land on</Text>
        <Text color="muted" style={{ marginTop: 6 }}>
          After signing in, Amazon shows a page that says it could not be found. That is expected: the sign-in code is in that page's address. Copy the
          whole address from the address bar and paste it here.
        </Text>
        <Input
          label="Address after sign-in"
          placeholder="https://www.amazon.com/ap/maplanding?openid.oa2.authorization_code=…"
          value={pasted}
          onChangeText={setPasted}
          autoCapitalize="none"
          autoCorrect={false}
          error={error ?? undefined}
          style={{ marginTop: 12 }}
        />
        <View style={{ flexDirection: "row", gap: 10, marginTop: 12, flexWrap: "wrap" }}>
          <Button icon="check" loading={busy} disabled={!pasted.trim()} onPress={() => onRedirect(pasted)}>
            Finish connecting
          </Button>
          <Button variant="ghost" onPress={onCancel}>
            Cancel
          </Button>
        </View>
      </View>
    </Card>
  );
}
