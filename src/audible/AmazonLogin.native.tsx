/**
 * Amazon sign-in for linking Audible, iOS and Android. Amazon's page is shown in a WebView;
 * when it navigates to the sign-in's landing address (…/ap/maplanding?…) the navigation is
 * stopped and that address, which carries the authorization code, is handed back. The user
 * types their password into Amazon's page, never into ours.
 */
import { useRef } from "react";
import { View } from "react-native";
import { WebView } from "react-native-webview";

import { Button, Card, Spinner, Text, useTheme } from "@/ui";

import type { AmazonLoginProps } from "./AmazonLogin";

const LANDING = "/ap/maplanding";

export function AmazonLogin({ url, onRedirect, onCancel, busy, error }: AmazonLoginProps) {
  const t = useTheme();
  const handled = useRef(false);

  function landed(address: string) {
    if (handled.current || !address.includes(LANDING)) return false;
    handled.current = true;
    onRedirect(address);
    return true;
  }

  return (
    <View style={{ gap: 12 }}>
      <Card variant="outline" style={{ padding: 0, overflow: "hidden" }}>
        <View style={{ height: 600 }}>
          {busy ? (
            <Spinner size="lg" label="Connecting your Audible account" style={{ flex: 1, alignSelf: "center" }} />
          ) : (
            <WebView
              source={{ uri: url }}
              incognito
              sharedCookiesEnabled={false}
              onShouldStartLoadWithRequest={(request) => !landed(request.url)}
              onNavigationStateChange={(state) => {
                landed(state.url);
              }}
              startInLoadingState
              renderLoading={() => <Spinner size="lg" style={{ flex: 1, alignSelf: "center" }} />}
              style={{ backgroundColor: t.colors.surface.card }}
            />
          )}
        </View>
      </Card>
      {error ? <Text color="danger">{error}</Text> : null}
      <Text variant="bodySm" color="muted">
        You are signing in on Amazon's own page. Bookbinding is added to your Amazon account as an Audible device and can be removed there, or by
        disconnecting here.
      </Text>
      <Button variant="ghost" style={{ alignSelf: "flex-start" }} onPress={onCancel}>
        Cancel
      </Button>
    </View>
  );
}
