/**
 * UI kit gallery — renders every component in the Bookbinding UI library with its variants.
 * Open /ui-kit on web (bun run web) or navigate to it from a dev build to check changes visually.
 * Not a product screen; safe to leave out of navigation.
 */
import { useState, type ReactNode } from "react";
import { View, type StyleProp, type ViewStyle } from "react-native";

import { useAuth } from "@/auth/AuthContext";
import {
  AnswerOption,
  Avatar,
  Badge,
  BookCover,
  Button,
  Card,
  Checkbox,
  Dialog,
  Icon,
  IconButton,
  Input,
  LeaderboardRow,
  ProgressBar,
  Radio,
  Screen,
  Select,
  Spinner,
  Switch,
  Table,
  Tabs,
  Tag,
  Text,
  Toast,
  Tooltip,
  VerifiedMark,
  useBreakpoint,
  useTheme,
} from "@/ui";

function Section({ title, children, style }: { title: string; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  return (
    <View style={[{ gap: 12 }, style]}>
      <Text variant="eyebrow">{title}</Text>
      {children}
    </View>
  );
}

function Row({ children, align = "center" }: { children: ReactNode; align?: "center" | "flex-end" | "flex-start" }) {
  return <View style={{ flexDirection: "row", flexWrap: "wrap", alignItems: align, gap: 12 }}>{children}</View>;
}

export default function UiKitScreen() {
  const t = useTheme();
  const { isPhone } = useBreakpoint();
  // Sections flow in one column on phones and two on wider screens.
  const cell: ViewStyle = { flexBasis: isPhone ? "100%" : "46%", flexGrow: 1, minWidth: 0 };
  const { state, signOut } = useAuth();
  const user = state.status === "signedIn" ? state.user : null;
  const [dialogOpen, setDialogOpen] = useState(false);
  const [shelf, setShelf] = useState("r");
  const [answer, setAnswer] = useState<string | null>(null);

  const tableData = [
    { key: "1", title: "The Great Gatsby", author: "F. Scott Fitzgerald", isbn: "9780743273565" },
    { key: "2", title: "To Kill a Mockingbird", author: "Harper Lee", isbn: "9780061120084" },
    { key: "3", title: "1984", author: "George Orwell", isbn: "9780451524935" },
  ];

  return (
    <Screen width="wide" contentStyle={{ gap: 36 }}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
          <Text variant="bodySm" color="muted" numberOfLines={1} style={{ flexShrink: 1 }}>
            Signed in as {user?.email ?? "…"}
          </Text>
          <Button variant="ghost" size="sm" icon="log-out" onPress={() => signOut()}>
            Sign out
          </Button>
        </View>

        <View style={{ gap: 6 }}>
          <Text variant="eyebrow">Bookbinding · UI kit</Text>
          <Text variant="h1">Every component, every variant</Text>
          <Text color="muted">A sunlit reading nook: paper, moss, terracotta, old spines.</Text>
        </View>

        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 36 }}>
        <Section title="Type" style={cell}>
          <Text variant="display">Aa Display</Text>
          <Text variant="h1">Heading one</Text>
          <Text variant="h2">Heading two</Text>
          <Text variant="h3">Heading three</Text>
          <Text>Body — Got a new shelf? Snap it and we'll add every spine.</Text>
          <Text variant="bodySm" color="muted">Body small — Good light helps. Tilted books are fine.</Text>
          <Text variant="label">Label</Text>
          <Text variant="eyebrow">Daily trivia · No. 212</Text>
          <Text variant="numeral">p. 311 of 502</Text>
        </Section>

        <Section title="Buttons" style={cell}>
          <Row>
            <Button icon="camera">Scan shelf</Button>
            <Button variant="secondary" iconRight="arrow-right">Play</Button>
            <Button variant="highlight" icon="sparkles">Claim</Button>
            <Button variant="outline">Invite</Button>
            <Button variant="ghost">Skip</Button>
          </Row>
          <Row>
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
            <Button disabled>Disabled</Button>
          </Row>
          <Button fullWidth icon="scan-line">Add 5 to library</Button>
          <Row>
            <IconButton icon="search" label="Search" />
            <IconButton icon="plus" label="Add" variant="primary" />
            <IconButton icon="share-2" label="Share" variant="outline" />
            <IconButton icon="more-horizontal" label="More" variant="ghost" />
            <IconButton icon="bookmark" label="Save" size="sm" />
            <IconButton icon="scan-line" label="Scan" size="lg" variant="primary" />
            <IconButton icon="x" label="Close" variant="glass" />
          </Row>
          <Row>
            {["book-open", "library", "users", "trophy", "flame", "brain", "leaf", "timer", "scan-line", "camera", "sparkles", "bookmark"].map((n) => (
              <Icon key={n} name={n} size={22} />
            ))}
          </Row>
        </Section>

        <Section title="Covers" style={cell}>
          <Row align="flex-end">
            <BookCover isbn="9780393635522" title="The Overstory" author="Richard Powers" tone="slate" size="lg" />
            <BookCover isbn="9781571313560" title="Braiding Sweetgrass" author="R. W. Kimmerer" tone="moss" size="md" />
            <BookCover title="Pilgrim at Tinker Creek" author="Annie Dillard" tone="ochre" size="md" />
            <BookCover isbn="9780380730407" title="Rebecca" author="Daphne du Maurier" tone="berry" size="sm" />
            <BookCover title="x" tone="bark" size="xs" />
          </Row>
        </Section>

        <Section title="Cards" style={cell}>
          <Card>
            <Text variant="eyebrow">Default</Text>
            <Text variant="h3" style={{ marginTop: 6 }}>214 books</Text>
          </Card>
          <Card variant="brand" shape="leaf" interactive>
            <Text variant="eyebrow" color="onBrand" style={{ opacity: 0.8 }}>Brand · leaf</Text>
            <Text variant="h2" color="onBrand" style={{ marginTop: 6 }}>Trivia is live</Text>
          </Card>
          <Row>
            <Card variant="outline" interactive style={{ flex: 1 }}>
              <Text variant="eyebrow">Outline</Text>
              <Text variant="h3" style={{ marginTop: 6 }}>Join a group</Text>
            </Card>
            <Card variant="sunken" style={{ flex: 1 }}>
              <Text variant="eyebrow">Sunken</Text>
              <Text variant="h3" style={{ marginTop: 6 }}>Shelf</Text>
            </Card>
          </Row>
          <Row>
            <Card variant="clay" style={{ flex: 1 }}>
              <Text variant="eyebrow" color="onBrand" style={{ opacity: 0.8 }}>Clay</Text>
              <Text variant="h3" color="onBrand" style={{ marginTop: 6 }}>Play</Text>
            </Card>
            <Card variant="ochre" style={{ flex: 1 }}>
              <Text variant="eyebrow" color="heading" style={{ opacity: 0.7 }}>Ochre</Text>
              <Text variant="h3" style={{ marginTop: 6 }}>+120 points</Text>
            </Card>
          </Row>
        </Section>

        <Section title="Badges, tags, avatars" style={cell}>
          <Row>
            <Badge tone="clay" icon="flame">7 day streak</Badge>
            <Badge tone="moss" variant="solid">Reading</Badge>
            <Badge tone="ochre" variant="solid" icon="trophy">1st</Badge>
            <Badge tone="slate">New</Badge>
            <Badge tone="neutral">Owned</Badge>
            <Badge tone="danger">Unmatched</Badge>
          </Row>
          <Row>
            <Tag selected>All books</Tag>
            <Tag icon="leaf">Nature</Tag>
            <Tag onPress={() => undefined}>Classics</Tag>
            <Tag onRemove={() => undefined}>Poetry</Tag>
          </Row>
          <Row>
            <Avatar name="Fern Folio" shape="leaf" tone="moss" />
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Text variant="label">Nora</Text>
              <VerifiedMark />
            </View>
            <VerifiedMark tone="ochre" size={18} label="Verified bookstore" />
            <Avatar name="Maya Okafor" ring />
            <Avatar name="Sam Reyes" />
            <Avatar name="Ines Park" />
            <Avatar name="Leo Brandt" />
          </Row>
          <Row>
            <View style={{ flex: 1 }}>
              <ProgressBar value={62} label="The Overstory" showValue />
            </View>
            <View style={{ flex: 1 }}>
              <ProgressBar value={18} max={30} tone="clay" label="Yearly goal · 18 of 30" />
            </View>
          </Row>
        </Section>

        <Section title="Forms" style={cell}>
          <Input label="Group name" placeholder="Sunday Readers" hint="Friends see this" />
          <Input icon="search" placeholder="Search title, author, ISBN" />
          <Input label="Invite code" defaultValue="BR-2041" error="That code has expired." />
          <Select label="Reading pace" options={["A book a week", "A book a month", "Whenever"]} defaultValue="A book a month" />
          <Checkbox label="Count re-reads" description="Books you finish again add to your goal." defaultChecked />
          <Checkbox label="Spoiler-free feed" />
          <Radio options={["Public", "Private", "Invite only"]} defaultValue="Public" direction="row" />
          <Switch label="Paper grain" defaultChecked />
          <Switch label="Reduce motion" />
        </Section>

        <Section title="Tabs" style={cell}>
          <Tabs items={["Today", "This week", "All time"]} />
          <Tabs
            variant="underline"
            fullWidth
            value={shelf}
            onChange={setShelf}
            items={[
              { value: "r", label: "Reading", count: 3 },
              { value: "w", label: "Want to read", count: 41 },
              { value: "f", label: "Finished", count: 112 },
            ]}
          />
        </Section>

        <Section title="Game" style={cell}>
          <View>
            {[
              ["A", "Middlemarch"],
              ["B", "Bleak House"],
              ["C", "Rebecca"],
              ["D", "Persuasion"],
            ].map(([letter, title]) => {
              const revealed = answer !== null;
              const state = !revealed ? "idle" : title === "Rebecca" ? "correct" : answer === title ? "wrong" : "dimmed";
              return (
                <AnswerOption key={letter} letter={letter} state={state} disabled={revealed} onPress={() => setAnswer(title)}>
                  {title}
                </AnswerOption>
              );
            })}
            <Button variant="ghost" size="sm" onPress={() => setAnswer(null)}>Reset round</Button>
          </View>
          <Card padding={6}>
            <LeaderboardRow rank={1} name="Maya Okafor" points={1240} detail="14 books · 6 day streak" delta={120} />
            <LeaderboardRow rank={2} name="Sam Reyes" points={1105} detail="9 books · 3 day streak" delta={-40} isYou />
            <LeaderboardRow rank={3} name="Ines Park" points={980} detail="11 books" delta={15} />
            <LeaderboardRow rank={4} name="Leo Brandt" points={760} detail="6 books" delta={0} />
          </Card>
        </Section>

        <Section title="Overlays" style={cell}>
          <Toast tone="success" icon="check" title="Added to library" message="The Overstory is on your Want to read shelf." action="Undo" />
          <Toast tone="reward" icon="sparkles" title="Correct! +96" />
          <Toast tone="neutral" icon="users" title="Sunday Readers matched you" message="Fit 92% · 4 readers" action="View" />
          <Toast tone="danger" icon="x" title="Not quite — it was Rebecca." />
          <Row>
            <Button variant="outline" size="sm" onPress={() => setDialogOpen(true)}>Open dialog</Button>
            <Tooltip content="Long-press me" placement="bottom">
              <IconButton icon="info" label="Info" />
            </Tooltip>
            <Tooltip content="Verified bookstore" open>
              <Badge tone="ochre" icon="store">Bookstore</Badge>
            </Tooltip>
          </Row>
          <Dialog
            inline
            open
            title="Leave Sunday Readers?"
            description="Your points stay on this week's board."
            actions={
              <>
                <Button variant="ghost">Stay</Button>
                <Button variant="secondary">Leave</Button>
              </>
            }
          />
          <Dialog
            open={dialogOpen}
            onClose={() => setDialogOpen(false)}
            title="Leave Sunday Readers?"
            description="Your points stay on this week's board."
            actions={
              <>
                <Button variant="ghost" onPress={() => setDialogOpen(false)}>Stay</Button>
                <Button variant="secondary" onPress={() => setDialogOpen(false)}>Leave</Button>
              </>
            }
          />
        </Section>

        <Section title="Loading" style={cell}>
          <Row>
            <Spinner size="sm" />
            <Spinner size="md" />
            <Spinner size="lg" />
            <Spinner tone="clay" />
            <Spinner tone="ink" label="Finding your shelf…" />
          </Row>
          <Row>
            <Button loading>Signing in…</Button>
            <Button variant="secondary" loading>Saving</Button>
            <Button variant="outline" loading>Continue with Google</Button>
            <Button variant="ghost" loading size="sm">Loading</Button>
          </Row>
          <Card variant="brand" shape="leaf">
            <Spinner tone="onBrand" label="Scanning 14 spines…" />
          </Card>
        </Section>
        
        <Section title="Table" style={cell}>
          <Card>
            <Table
              columns={[
                { title: "Title", dataIndex: "title", key: "title" },
                { title: "Author", dataIndex: "author", key: "author" },
                { title: "ISBN", dataIndex: "isbn", key: "isbn" },
              ]}
              dataSource={tableData}
            />
          </Card>
        </Section>
        </View>
    </Screen>
  );
}
