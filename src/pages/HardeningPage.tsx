import {useMemo, useState} from 'react';
import {CheckCircle2, Laptop, Router, ShieldCheck} from 'lucide-react';
import {AspectRatio} from '@astryxdesign/core/AspectRatio';
import {Badge} from '@astryxdesign/core/Badge';
import {Banner} from '@astryxdesign/core/Banner';
import {Button} from '@astryxdesign/core/Button';
import {Card} from '@astryxdesign/core/Card';
import {CheckboxInput} from '@astryxdesign/core/CheckboxInput';
import {Divider} from '@astryxdesign/core/Divider';
import {Grid} from '@astryxdesign/core/Grid';
import {Icon} from '@astryxdesign/core/Icon';
import {HStack, VStack} from '@astryxdesign/core/Layout';
import {Section} from '@astryxdesign/core/Section';
import {Selector} from '@astryxdesign/core/Selector';
import {Switch} from '@astryxdesign/core/Switch';
import {Tab, TabList} from '@astryxdesign/core/TabList';
import {Heading, Text} from '@astryxdesign/core/Text';
import {LAPTOP_OPTIONS, NETWORK_OPTIONS} from '../data/catalog';
import type {PageProps} from '../types';

const OS_OPTIONS = [
  {
    value: 'Fedora Workstation (LUKS2 + SELinux)',
    label: 'Fedora Workstation (LUKS2 + SELinux)',
  },
  {
    value: 'Debian Stable (Full-Disk LUKS2 + AppArmor)',
    label: 'Debian Stable (Full-Disk LUKS2 + AppArmor)',
  },
  {
    value: 'Qubes OS (Compartmentalised VMs)',
    label: 'Qubes OS (Compartmentalised VMs)',
  },
  {
    value: 'Hardened macOS / Windows Pro (FileVault / BitLocker + TPM)',
    label: 'Hardened macOS / Windows Pro (FileVault / BitLocker + TPM)',
  },
];

const YUBIKEY_PRICE_AUD = 105;
const EXTRA_VLAN_SETUP_AUD = 45;

export function HardeningPage({onAddToCart, onNavigate}: PageProps) {
  const [activeTab, setActiveTab] = useState<string>('laptop');
  const [selectedLaptopId, setSelectedLaptopId] = useState<string>(
    LAPTOP_OPTIONS[0].id,
  );
  const [selectedOs, setSelectedOs] = useState<string>(OS_OPTIONS[0].value);
  const [enableLuksTpm, setEnableLuksTpm] = useState(true);
  const [enableBiosLock, setEnableBiosLock] = useState(true);
  const [enableTelemetryBlock, setEnableTelemetryBlock] = useState(true);
  const [addYubikey, setAddYubikey] = useState(false);

  const [selectedNetworkId, setSelectedNetworkId] = useState<string>(
    NETWORK_OPTIONS[0].id,
  );
  const [enableWireguard, setEnableWireguard] = useState(true);
  const [enableEncryptedDns, setEnableEncryptedDns] = useState(true);
  const [enableCustomVlan, setEnableCustomVlan] = useState(false);
  const [addedNotice, setAddedNotice] = useState<string | null>(null);

  const activeLaptop = useMemo(
    () =>
      LAPTOP_OPTIONS.find((item) => item.id === selectedLaptopId) ??
      LAPTOP_OPTIONS[0],
    [selectedLaptopId],
  );

  const activeNetwork = useMemo(
    () =>
      NETWORK_OPTIONS.find((item) => item.id === selectedNetworkId) ??
      NETWORK_OPTIONS[0],
    [selectedNetworkId],
  );

  const laptopTotalAud =
    activeLaptop.priceAud + (addYubikey ? YUBIKEY_PRICE_AUD : 0);
  const networkTotalAud =
    activeNetwork.priceAud + (enableCustomVlan ? EXTRA_VLAN_SETUP_AUD : 0);

  const handleAddLaptop = () => {
    const checklist = [
      selectedOs,
      enableLuksTpm ? 'LUKS2/TPM2' : null,
      enableBiosLock ? 'UEFI/BIOS Lock' : null,
      enableTelemetryBlock ? 'DoT + MAC Rand' : null,
      addYubikey ? 'YubiKey 5 NFC' : null,
    ].filter(Boolean);

    onAddToCart({
      id: `${activeLaptop.id}-${selectedOs}-${addYubikey ? 'yk' : 'std'}`,
      category: 'laptop',
      title: activeLaptop.title,
      subtitle: checklist.join(' · '),
      priceAud: laptopTotalAud,
    });
    setAddedNotice(
      `Added ${activeLaptop.title} (A$${laptopTotalAud.toLocaleString('en-AU')}) to your quote.`,
    );
  };

  const handleAddNetwork = () => {
    const profile = [
      activeNetwork.tier,
      enableWireguard ? 'WireGuard Kill-Switch' : null,
      enableEncryptedDns ? 'NextDNS / Quad9 DoH' : null,
      enableCustomVlan ? 'Custom Multi-VLAN (+A$45)' : null,
    ].filter(Boolean);

    onAddToCart({
      id: `${activeNetwork.id}-${enableCustomVlan ? 'vlan' : 'std'}`,
      category: 'network',
      title: activeNetwork.title,
      subtitle: profile.join(' · '),
      priceAud: networkTotalAud,
    });
    setAddedNotice(
      `Added ${activeNetwork.title} (A$${networkTotalAud.toLocaleString('en-AU')}) to your quote.`,
    );
  };

  return (
    <VStack gap={6}>
      <Section variant="section" padding={5}>
        <VStack gap={4}>
          <Grid columns={{minWidth: 300}} gap={5} align="center">
            <VStack gap={3}>
              <HStack gap={2} wrap="wrap" vAlign="center">
                <Badge variant="info" label="Full-Disk Encryption" />
                <Badge variant="info" label="Built-In VPN Routers" />
                <Badge variant="success" label="12–24 Mo AU Warranty" />
              </HStack>
              <Heading level={1}>Laptop Security &amp; Private Wi-Fi</Heading>
              <Text type="body" color="secondary">
                Make your laptop or home Wi-Fi private without needing to be an
                IT expert — send in your own laptop via Express Post, buy a
                ready-to-go ThinkPad, or plug in a pre-configured VPN router.
              </Text>
            </VStack>

            <Card padding={0}>
              <AspectRatio ratio={4 / 3} fit="cover">
                <img
                  src={`${import.meta.env.BASE_URL}assets/deadbolt-product-laptop-router.jpg`}
                  alt="Hardened ThinkPad laptop and pre-configured WireGuard travel router"
                />
              </AspectRatio>
            </Card>
          </Grid>

          <TabList
            role="tablist"
            value={activeTab}
            onChange={setActiveTab}
            hasDivider
          >
            <Tab
              value="laptop"
              label="Laptop Hardening"
              icon={<Icon icon={Laptop} />}
            />
            <Tab
              value="network"
              label="Network Security"
              icon={<Icon icon={Router} />}
            />
          </TabList>
        </VStack>
      </Section>

      {addedNotice && (
        <Banner
          status="success"
          title={addedNotice}
          isDismissable
          onDismiss={() => setAddedNotice(null)}
        />
      )}

      {activeTab === 'laptop' ? (
        <Grid columns={{minWidth: 300}} gap={5} align="start">
          <VStack gap={3}>
            <Text type="code" size="xsm" weight="bold" color="accent">
              CHOOSE BYO MAIL-IN OR TURNKEY REFURB
            </Text>
            {LAPTOP_OPTIONS.map((option) => {
              const isSelected = option.id === activeLaptop.id;
              return (
                <Card
                  key={option.id}
                  padding={4}
                  variant={isSelected ? 'muted' : 'default'}
                >
                  <VStack gap={2}>
                    <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2}>
                      <Badge
                        variant={
                          option.mode === 'BYO Mail-In' ? 'info' : 'success'
                        }
                        label={
                          option.mode === 'BYO Mail-In'
                            ? 'BYO Mail-In · 12 Mo'
                            : 'Turnkey Refurb · 24 Mo ACL'
                        }
                      />
                      <Text
                        type="code"
                        size="base"
                        weight="bold"
                        color="accent"
                        hasTabularNumbers
                      >
                        A${option.priceAud.toLocaleString('en-AU')}
                      </Text>
                    </HStack>
                    <Heading level={3}>{option.title}</Heading>
                    <Text type="supporting" color="secondary">
                      {option.specs}
                    </Text>
                    <Text type="supporting" color="secondary">
                      Turnaround: {option.turnaroundDays}
                    </Text>
                    <Button
                      label={
                        isSelected ? 'Selected Package' : 'Configure Package'
                      }
                      variant={isSelected ? 'primary' : 'secondary'}
                      size="md"
                      onClick={() => setSelectedLaptopId(option.id)}
                    />
                  </VStack>
                </Card>
              );
            })}
          </VStack>

          <Card padding={5}>
            <VStack gap={4}>
              <HStack hAlign="between" vAlign="start" wrap="wrap" gap={2}>
                <VStack gap={1}>
                  <Badge variant="info" label={activeLaptop.mode} />
                  <Heading level={2}>{activeLaptop.title}</Heading>
                  <Text type="supporting" color="secondary">
                    {activeLaptop.specs}
                  </Text>
                </VStack>
                <VStack hAlign="end" gap={0}>
                  <Text type="supporting" color="secondary">
                    Estimated Total (AUD)
                  </Text>
                  <Heading level={2} color="accent">
                    <Text type="inherit" weight="bold" hasTabularNumbers>
                      A${laptopTotalAud.toLocaleString('en-AU')}
                    </Text>
                  </Heading>
                </VStack>
              </HStack>

              <Divider />

              <Selector
                label="Target Operating System"
                options={OS_OPTIONS}
                value={selectedOs}
                onChange={(val) => {
                  if (val) setSelectedOs(val);
                }}
              />

              <VStack gap={2}>
                <Text type="code" size="xsm" weight="bold" color="secondary">
                  INCLUDED BENCH CHECKS
                </Text>
                {activeLaptop.checks.map((check) => (
                  <HStack key={check} gap={2} vAlign="start">
                    <Icon icon={CheckCircle2} size="sm" color="success" />
                    <Text type="supporting">{check}</Text>
                  </HStack>
                ))}
              </VStack>

              <Divider />

              <VStack gap={3}>
                <Text type="code" size="xsm" weight="bold" color="secondary">
                  HARDENING CHECKLIST &amp; HARDWARE KEY
                </Text>
                <CheckboxInput
                  label="LUKS2 / FileVault + TPM 2.0 Sealed Boot"
                  description="Requires hardware-backed PIN at boot; zero plaintext swap or hibernation."
                  value={enableLuksTpm}
                  onChange={setEnableLuksTpm}
                />
                <CheckboxInput
                  label="UEFI / BIOS Supervisor Lock & USB Boot Disable"
                  description="Prevents evil-maid boot tampering in transit or hotel rooms."
                  value={enableBiosLock}
                  onChange={setEnableBiosLock}
                />
                <CheckboxInput
                  label="Firewall + DNS-over-TLS + MAC Randomisation"
                  description="Pre-configured outbound firewall and Wi-Fi MAC spoofing."
                  value={enableTelemetryBlock}
                  onChange={setEnableTelemetryBlock}
                />
                <CheckboxInput
                  label={`Add YubiKey 5 NFC Hardware Key (+A$${YUBIKEY_PRICE_AUD})`}
                  description="Provisioned as FIDO2 / LUKS2 backup token."
                  value={addYubikey}
                  onChange={setAddYubikey}
                />
              </VStack>

              <HStack gap={3} wrap="wrap">
                <Button
                  label={`Add to Order / Quote — A$${laptopTotalAud.toLocaleString('en-AU')}`}
                  variant="primary"
                  size="lg"
                  onClick={handleAddLaptop}
                />
                <Button
                  label="Read Chain-of-Custody Spec"
                  variant="ghost"
                  size="md"
                  icon={<Icon icon={ShieldCheck} />}
                  onClick={() => onNavigate('trust')}
                />
              </HStack>
            </VStack>
          </Card>
        </Grid>
      ) : (
        <Grid columns={{minWidth: 300}} gap={5} align="start">
          <VStack gap={3}>
            <Text type="code" size="xsm" weight="bold" color="accent">
              SELECT HARDENED GATEWAY
            </Text>
            {NETWORK_OPTIONS.map((option) => {
              const isSelected = option.id === activeNetwork.id;
              return (
                <Card
                  key={option.id}
                  padding={4}
                  variant={isSelected ? 'muted' : 'default'}
                >
                  <VStack gap={2}>
                    <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2}>
                      <Badge
                        variant={option.tier === 'Travel' ? 'info' : 'success'}
                        label={
                          option.tier === 'Travel'
                            ? 'Travel Tier · 12 Mo'
                            : `${option.tier} Tier · 24 Mo ACL`
                        }
                      />
                      <Text
                        type="code"
                        size="base"
                        weight="bold"
                        color="accent"
                        hasTabularNumbers
                      >
                        A${option.priceAud.toLocaleString('en-AU')}
                      </Text>
                    </HStack>
                    <Heading level={3}>{option.title}</Heading>
                    <Text type="supporting" color="secondary">
                      {option.hardware}
                    </Text>
                    <Button
                      label={isSelected ? 'Selected Gateway' : 'Select Gateway'}
                      variant={isSelected ? 'primary' : 'secondary'}
                      size="md"
                      onClick={() => setSelectedNetworkId(option.id)}
                    />
                  </VStack>
                </Card>
              );
            })}
          </VStack>

          <Card padding={5}>
            <VStack gap={4}>
              <HStack hAlign="between" vAlign="start" wrap="wrap" gap={2}>
                <VStack gap={1}>
                  <Badge variant="info" label={`${activeNetwork.tier} Tier`} />
                  <Heading level={2}>{activeNetwork.title}</Heading>
                  <Text type="supporting" color="secondary">
                    {activeNetwork.hardware}
                  </Text>
                </VStack>
                <VStack hAlign="end" gap={0}>
                  <Text type="supporting" color="secondary">
                    Configured Total (AUD)
                  </Text>
                  <Heading level={2} color="accent">
                    <Text type="inherit" weight="bold" hasTabularNumbers>
                      A${networkTotalAud.toLocaleString('en-AU')}
                    </Text>
                  </Heading>
                </VStack>
              </HStack>

              <Divider />

              <VStack gap={2}>
                <Text type="code" size="xsm" weight="bold" color="secondary">
                  PRE-FLASHED NETWORK ARCHITECTURE
                </Text>
                {activeNetwork.features.map((feat) => (
                  <HStack key={feat} gap={2} vAlign="start">
                    <Icon icon={CheckCircle2} size="sm" color="success" />
                    <Text type="supporting">{feat}</Text>
                  </HStack>
                ))}
              </VStack>

              <Divider />

              <VStack gap={3}>
                <Text type="code" size="xsm" weight="bold" color="secondary">
                  TUNNEL &amp; DNS OPTIONS
                </Text>
                <Switch
                  label="WireGuard Kill-Switch Profile"
                  description="Drop all non-VPN WAN egress if tunnel drops."
                  value={enableWireguard}
                  onChange={setEnableWireguard}
                />
                <Switch
                  label="NextDNS / Quad9 Encrypted DNS + Pi-hole Blocklists"
                  description="Blocks telemetry, trackers, and malicious domains at gateway level."
                  value={enableEncryptedDns}
                  onChange={setEnableEncryptedDns}
                />
                <Switch
                  label={`Custom Multi-VLAN Segmentation (+A$${EXTRA_VLAN_SETUP_AUD})`}
                  description="Tailored Trusted / Work / IoT / Guest firewall rules for NBN or SOHO."
                  value={enableCustomVlan}
                  onChange={setEnableCustomVlan}
                />
              </VStack>

              <Button
                label={`Add to Order / Quote — A$${networkTotalAud.toLocaleString('en-AU')}`}
                variant="primary"
                size="lg"
                onClick={handleAddNetwork}
              />
            </VStack>
          </Card>
        </Grid>
      )}
    </VStack>
  );
}
