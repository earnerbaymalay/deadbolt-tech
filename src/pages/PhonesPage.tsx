import {useMemo, useState} from 'react';
import {CheckCircle2, ShieldCheck, Smartphone} from 'lucide-react';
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
import {
  SegmentedControl,
  SegmentedControlItem,
} from '@astryxdesign/core/SegmentedControl';
import {Table} from '@astryxdesign/core/Table';
import {Heading, Text} from '@astryxdesign/core/Text';
import {GRADES, PHONE_ADDONS, PHONE_MODELS} from '../data/catalog';
import type {DeviceGrade, PageProps, PhoneModel} from '../types';

type GenerationFilter = 'All' | 'Pixel 9' | 'Pixel 8' | 'Pixel 7';

function getPriceForGrade(model: PhoneModel, grade: DeviceGrade): number {
  if (grade === 'Open-Box') return model.openBoxAud;
  if (grade === 'A-Grade') return model.aGradeAud;
  return model.bGradeAud;
}

export function PhonesPage({onAddToCart, onNavigate}: PageProps) {
  const [generation, setGeneration] = useState<GenerationFilter>('All');
  const [grade, setGrade] = useState<DeviceGrade>('A-Grade');
  const [selectedId, setSelectedId] = useState<string>(PHONE_MODELS[0].id);
  const [selectedAddons, setSelectedAddons] = useState<Record<string, boolean>>({
    'banking-profile': true,
  });
  const [addedNotice, setAddedNotice] = useState<string | null>(null);

  const filteredModels = useMemo(() => {
    if (generation === 'All') return PHONE_MODELS;
    return PHONE_MODELS.filter((m) => m.generation === generation);
  }, [generation]);

  const activeModel = useMemo(() => {
    return (
      filteredModels.find((m) => m.id === selectedId) ??
      filteredModels[0] ??
      PHONE_MODELS[0]
    );
  }, [filteredModels, selectedId]);

  const activeGrade = GRADES[grade];
  const basePriceAud = getPriceForGrade(activeModel, grade);
  const addonsTotalAud = PHONE_ADDONS.reduce(
    (sum, addon) => sum + (selectedAddons[addon.id] ? addon.priceAud : 0),
    0,
  );
  const totalAud = basePriceAud + addonsTotalAud;

  const toggleAddon = (id: string, checked: boolean) => {
    setSelectedAddons((prev) => ({...prev, [id]: checked}));
  };

  const handleAddOrder = () => {
    const chosenAddonLabels = PHONE_ADDONS.filter(
      (a) => selectedAddons[a.id],
    ).map((a) => a.label);
    const subtitleParts = [
      `${grade} (${activeGrade.warrantyMonths} mo ACL)`,
      ...chosenAddonLabels,
    ];
    onAddToCart({
      id: `${activeModel.id}-${grade}-${chosenAddonLabels.join(',')}`,
      category: 'phone',
      title: activeModel.name,
      subtitle: subtitleParts.join(' · '),
      priceAud: totalAud,
    });
    setAddedNotice(
      `Added ${activeModel.name} (${grade}) — A$${totalAud.toLocaleString('en-AU')} to your quote.`,
    );
  };

  const gradeComparisonRows = (
    ['Open-Box', 'A-Grade', 'B-Grade'] as DeviceGrade[]
  ).map((g) => ({
    id: g,
    grade: g,
    warranty: `${GRADES[g].warrantyMonths} months ACL`,
    battery: GRADES[g].batteryMinimum,
    cosmetic: GRADES[g].cosmeticSummary,
    price: `A$${getPriceForGrade(activeModel, g).toLocaleString('en-AU')}`,
  }));

  return (
    <VStack gap={6}>
      <Section variant="section" padding={5}>
        <VStack gap={3}>
          <HStack gap={2} wrap="wrap" vAlign="center">
            <Badge variant="success" label="Ready to Use with GrapheneOS" />
            <Badge variant="info" label="AU Banking & myGov Compatible" />
          </HStack>
          <Heading level={1}>Private Google Pixels</Heading>
          <Text type="body" color="secondary">
            Every phone arrives ready to use with GrapheneOS installed, no
            tracking, a numbered AusPost Express security seal, and a 12–24
            month Australian warranty.
          </Text>

          <HStack gap={4} wrap="wrap" vAlign="center" hAlign="between">
            <SegmentedControl
              label="Filter by Pixel generation"
              value={generation}
              onChange={(val) => setGeneration(val as GenerationFilter)}
            >
              <SegmentedControlItem value="All" label="All Pixels" />
              <SegmentedControlItem value="Pixel 9" label="Pixel 9" />
              <SegmentedControlItem value="Pixel 8" label="Pixel 8" />
              <SegmentedControlItem value="Pixel 7" label="Pixel 7" />
            </SegmentedControl>

            <SegmentedControl
              label="Select cosmetic grade"
              value={grade}
              onChange={(val) => setGrade(val as DeviceGrade)}
            >
              <SegmentedControlItem value="Open-Box" label="Open-Box" />
              <SegmentedControlItem value="A-Grade" label="A-Grade" />
              <SegmentedControlItem value="B-Grade" label="B-Grade" />
            </SegmentedControl>
          </HStack>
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

      <Grid columns={{minWidth: 300}} gap={5} align="start">
        <VStack gap={3}>
          <Text type="code" size="xsm" weight="bold" color="accent">
            SELECT HARDWARE ({filteredModels.length} MODELS)
          </Text>

          {filteredModels.map((model) => {
            const isSelected = model.id === activeModel.id;
            const modelPrice = getPriceForGrade(model, grade);
            return (
              <Card
                key={model.id}
                padding={4}
                variant={isSelected ? 'muted' : 'default'}
              >
                <VStack gap={2}>
                  <HStack hAlign="between" vAlign="center" wrap="wrap" gap={2}>
                    <HStack gap={2} vAlign="center">
                      <Icon icon={Smartphone} size="sm" color="accent" />
                      <Heading level={3}>{model.name}</Heading>
                    </HStack>
                    <Text
                      type="code"
                      size="base"
                      weight="bold"
                      color="accent"
                      hasTabularNumbers
                    >
                      A${modelPrice.toLocaleString('en-AU')}
                    </Text>
                  </HStack>

                  <HStack gap={2} wrap="wrap" vAlign="center">
                    <Badge variant="neutral" label={model.chipset} />
                    <Badge
                      variant={activeGrade.badgeVariant}
                      label={`${grade} · ${activeGrade.warrantyMonths} Mo`}
                    />
                  </HStack>

                  <Text type="supporting" color="secondary">
                    {model.supportWindow}
                  </Text>

                  <Button
                    label={isSelected ? 'Inspecting Specs' : 'Inspect & Configure'}
                    variant={isSelected ? 'primary' : 'secondary'}
                    size="md"
                    onClick={() => setSelectedId(model.id)}
                  />
                </VStack>
              </Card>
            );
          })}
        </VStack>

        <Card padding={5}>
          <VStack gap={4}>
            <Card padding={0}>
              <AspectRatio ratio={4 / 3} fit="cover">
                <img
                  src={`${import.meta.env.BASE_URL}assets/deadbolt-product-pixel.jpg`}
                  alt="Deadbolt Tech GrapheneOS Pixel handset with Titan M2 verified boot and tamper-evident seal"
                />
              </AspectRatio>
            </Card>

            <HStack hAlign="between" vAlign="start" wrap="wrap" gap={2}>
              <VStack gap={1}>
                <HStack gap={2} vAlign="center" wrap="wrap">
                  <Badge
                    variant={activeGrade.badgeVariant}
                    label={`${grade} · ${activeGrade.warrantyMonths} Mo ACL`}
                  />
                  {activeModel.titanM2 && (
                    <Badge variant="success" label="Titan M2 Verified" />
                  )}
                </HStack>
                <Heading level={2}>{activeModel.name}</Heading>
                <Text type="supporting" color="secondary">
                  {activeModel.chipset} · {activeModel.storage} · Battery{' '}
                  {activeGrade.batteryMinimum}
                </Text>
              </VStack>

              <VStack hAlign="end" gap={0}>
                <Text type="supporting" color="secondary">
                  Configured Total (AUD)
                </Text>
                <Heading level={2} color="accent">
                  <Text type="inherit" weight="bold" hasTabularNumbers>
                    A${totalAud.toLocaleString('en-AU')}
                  </Text>
                </Heading>
              </VStack>
            </HStack>

            <Divider />

            <VStack gap={2}>
              <Text type="code" size="xsm" weight="bold" color="secondary">
                HARDWARE &amp; SECURITY SPECS
              </Text>
              {activeModel.highlights.map((item) => (
                <HStack key={item} gap={2} vAlign="start">
                  <Icon icon={CheckCircle2} size="sm" color="success" />
                  <Text type="supporting">{item}</Text>
                </HStack>
              ))}
            </VStack>

            <Divider />

            <VStack gap={3}>
              <Text type="code" size="xsm" weight="bold" color="secondary">
                OPTIONAL SECURITY ADD-ONS
              </Text>
              {PHONE_ADDONS.map((addon) => (
                <CheckboxInput
                  key={addon.id}
                  label={`${addon.label} (${addon.priceAud === 0 ? '+A$0' : `+A$${addon.priceAud}`})`}
                  description={addon.description}
                  value={Boolean(selectedAddons[addon.id])}
                  onChange={(checked) => toggleAddon(addon.id, checked)}
                />
              ))}
            </VStack>

            <HStack gap={3} wrap="wrap">
              <Button
                label={`Add to Order / Quote — A$${totalAud.toLocaleString('en-AU')}`}
                variant="primary"
                size="lg"
                onClick={handleAddOrder}
              />
              <Button
                label="Verified Boot Guide"
                variant="ghost"
                size="md"
                icon={<Icon icon={ShieldCheck} />}
                onClick={() => onNavigate('trust')}
              />
            </HStack>
          </VStack>
        </Card>
      </Grid>

      <Section variant="section" padding={5}>
        <VStack gap={3}>
          <Heading level={2}>
            Grade Transparency for {activeModel.name}
          </Heading>
          <Text type="supporting" color="secondary">
            Compare cosmetic finish, battery floor, and ACL warranty across all
            three grades.
          </Text>
          <Table
            data={gradeComparisonRows}
            idKey="id"
            isStriped
            hasHover
            columns={[
              {key: 'grade', header: 'Grade'},
              {key: 'warranty', header: 'ACL Warranty'},
              {key: 'battery', header: 'Battery Floor'},
              {key: 'cosmetic', header: 'Cosmetic Standard'},
              {key: 'price', header: 'AUD Price'},
            ]}
          />
        </VStack>
      </Section>
    </VStack>
  );
}
