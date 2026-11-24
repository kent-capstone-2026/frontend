/**
 * Connect an Audible account and import its library. The sign-in is Amazon's own page
 * (see src/audible/AmazonLogin); once linked, an import is queued as a scan with source
 * "audible" and followed on /scan/[id] like a shelf scan: the worker fetches the library,
 * matches it on Open Library, and the usual review screen takes it from there.
 */
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { View } from "react-native";

import {
  completeAudibleLink,
  disconnectAudible,
  getAudibleAccount,
  importAudible,
  syncAudible,
  listAudibleCountries,
  startAudibleLink,
  type AudibleAccount,
  type AudibleCountry,
  type AudibleLinkStart,
} from "@/api";
import { useCachedState } from "@/useCachedState";
import { AmazonLogin } from "@/audible/AmazonLogin";
import { Button, Card, Dialog, Screen, Select, Spinner, Text } from "@/ui";

function errorMessage(e: unknown) {
  return e instanceof Error ? e.message : "Something went wrong";
}

function when(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export default function AudibleScreen() {
  const router = useRouter();
  const [account, setAccount] = useCachedState<AudibleAccount | null | undefined>("/audible/account", undefined);
  const [countries, setCountries] = useState<AudibleCountry[]>([]);
  const [country, setCountry] = useState("us");
  const [login, setLogin] = useState<AudibleLinkStart | null>(null);
  const [busy, setBusy] = useState<"start" | "complete" | "import" | "sync" | "disconnect" | null>(null);
  const [synced, setSynced] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [askingDisconnect, setAskingDisconnect] = useState(false);

  const load = useCallback(async () => {
    setError(null);
    try {
      const [, list] = await Promise.all([getAudibleAccount(), listAudibleCountries()]);
      setCountries(list);
    } catch (e) {
      setError(errorMessage(e));
      setAccount(null);
    }
  }, [setAccount]);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function connect() {
    setBusy("start");
    setError(null);
    try {
      setLogin(await startAudibleLink(country));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  async function finish(redirectUrl: string) {
    if (!login) return;
    setBusy("complete");
    setError(null);
    try {
      setAccount(await completeAudibleLink(login.state, redirectUrl));
      setLogin(null);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  async function startImport() {
    setBusy("import");
    setError(null);
    try {
      const scan = await importAudible();
      router.replace(`/scan/${scan.id}`);
    } catch (e) {
      setError(errorMessage(e));
      setBusy(null);
    }
  }

  async function sync() {
    setBusy("sync");
    setError(null);
    setSynced(null);
    try {
      const { updated, linked } = await syncAudible();
      setSynced(
        linked === 0
          ? "No audiobooks from Audible are on your shelf yet. Import your library first."
          : updated === 0
            ? "Your shelf is up to date with Audible."
            : `Updated your progress on ${updated} audiobook${updated === 1 ? "" : "s"}.`,
      );
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  async function disconnect() {
    setBusy("disconnect");
    setError(null);
    try {
      await disconnectAudible();
      setAccount(null);
      setAskingDisconnect(false);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(null);
    }
  }

  return (
    <Screen>
      <View style={{ marginBottom: 20 }}>
        <Text variant="eyebrow">Add books</Text>
        <Text variant="h1">Audible</Text>
        <Text color="muted" style={{ marginTop: 6 }}>
          Bring your audiobook library onto your shelf. You sign in on Amazon's page; Bookbinding is registered on your account as an Audible device
          and reads the list of titles you own.
        </Text>
      </View>

      {account === undefined ? (
        <Spinner size="lg" label="Checking your account" style={{ alignSelf: "center" }} />
      ) : login ? (
        <AmazonLogin url={login.login_url} onRedirect={finish} onCancel={() => setLogin(null)} busy={busy === "complete"} error={error} />
      ) : account ? (
        <Card variant="brand" shape="leaf">
          <Text variant="eyebrow" color="onBrand">
            Connected
          </Text>
          <Text variant="h2" color="onBrand">
            {account.customer_name ?? "Audible account"}
          </Text>
          <Text color="onBrand" style={{ marginTop: 4, opacity: 0.85 }}>
            {`Audible ${account.country} · connected ${when(account.linked_at)}${account.last_import_at ? ` · last import ${when(account.last_import_at)}` : ""}`}
          </Text>
          <View style={{ flexDirection: "row", gap: 10, marginTop: 20, flexWrap: "wrap" }}>
            <Button icon="download" loading={busy === "import"} onPress={startImport}>
              Import library
            </Button>
            <Button variant="outline" icon="refresh-cw" loading={busy === "sync"} onPress={sync}>
              Sync progress
            </Button>
            <Button variant="outline" onPress={() => setAskingDisconnect(true)}>
              Disconnect
            </Button>
          </View>
          <Text variant="bodySm" color="onBrand" style={{ marginTop: 14, opacity: 0.8 }}>
            Importing lists every audiobook you own; you review the matches before anything is added. Podcasts are left out. Syncing moves the
            audiobooks already on your shelf forward to how far you have listened, except ones whose progress you set yourself.
          </Text>
          {synced ? (
            <Text variant="label" color="onBrand" style={{ marginTop: 10 }}>
              {synced}
            </Text>
          ) : null}
        </Card>
      ) : (
        <Card variant="outline">
          <Text variant="h3">Connect your account</Text>
          <Select
            label="Audible marketplace"
            hint="The store your Audible account belongs to."
            options={countries.length ? countries.map((c) => ({ value: c.code, label: c.name })) : [{ value: "us", label: "United States" }]}
            value={country}
            onChange={setCountry}
            style={{ marginTop: 12 }}
          />
          <Button icon="log-in" loading={busy === "start"} style={{ alignSelf: "flex-start", marginTop: 16 }} onPress={connect}>
            Sign in with Amazon
          </Button>
          <Text variant="bodySm" color="muted" style={{ marginTop: 14 }}>
            Amazon will show the sign-in as a new Audible app on your account. You can remove it there at any time, or disconnect here.
          </Text>
        </Card>
      )}

      {error && !login ? (
        <Text color="danger" style={{ marginTop: 12 }}>
          {error}
        </Text>
      ) : null}

      <Button variant="ghost" style={{ alignSelf: "flex-start", marginTop: 24 }} onPress={() => router.replace("/library")}>
        Back to library
      </Button>

      <Dialog
        open={askingDisconnect}
        onClose={() => setAskingDisconnect(false)}
        title="Disconnect Audible?"
        description="The device registration is removed from your Amazon account and the tokens are deleted. Books already on your shelf stay."
        actions={
          <>
            <Button variant="ghost" onPress={() => setAskingDisconnect(false)}>
              Keep it
            </Button>
            <Button variant="secondary" loading={busy === "disconnect"} onPress={disconnect}>
              Disconnect
            </Button>
          </>
        }
      />
    </Screen>
  );
}
