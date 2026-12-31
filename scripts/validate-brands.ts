import fs from 'node:fs';
import path from 'node:path';

const EXPECTED_MAP: Array<[string, string]> = [
  ['可信云', 'https://work.kosingaff.com/#/?code=rjPHiANt'],
  ['暮光加速', 'https://varnexa.twilightaff.com/#/?code=llbRhVlt'],
  ['微风网络', 'https://edp01.breezenetaff.com/#/?code=bjcyp1nF'],
  ['飞猫云', 'https://flycat1.flycatvipaff.cc/#/?code=V6XVfgUf'],
  ['大佬云', 'https://a01vipaff.dalaoyunaff.com/#/?code=idILmFfa'],
  ['Firefly', 'https://vip02.fireflyaff.com/#/?code=C0n61tH0'],
  ['无忧链接', 'https://wep01.worryfreeaff.com/#/?code=vKWEkO9a'],
  ['闪跃', 'https://vip02.flashleapaff.com/#/?code=W6Um323D'],
  ['灵猫网络', 'https://vip02.civetaff.com/#/?code=DvsXt8dj'],
  ['跨界云', 'https://vip02.kuajieaff.com/#/?code=2o1dZMVg'],
  ['唯兔云', 'https://fast.v2yunvipaff.com/#/?code=WK64VcLQ'],
  ['U1S1', 'https://pkdj7.vipaff.cc/#/?code=CdGJZMU4'],
  ['光速云', 'https://mdlky.gsyaff.com/#/?code=V1gaNiqM'],
  ['Sogo云', 'https://wzjc.sogoyunaff.cc/#/?code=Je7ERkqH'],
  ['星岛梦', 'https://kfccbb.xingdaomeng.com/#/?code=u9hlehtH'],
  ['二猫云', 'https://waaa.2maoyunaff.cc/#/?code=BJUrjOwg'],
  ['一翻云', 'https://wzjc.1flyunaff.cc/#/?code=5MAi5dms'],
  ['全球云', 'https://sswdh.gcvipaff.com/#/?code=cB4xdWBt'],
  ['隐形人', 'https://varnexa.invisibleaff.com/#/?code=FB8Iexpc'],
  ['快狸', 'https://work.kuailicloud.cc/#/?code=C0PFl2nJ'],
  ['榴莲云', 'https://a01vipaff.liulianyunaff.com/#/?code=n0zjGxBM'],
  ['闪电鼠', 'https://a01vipaff.shandianshuaff.com/#/?code=w4SiAP9N'],
  ['环球梯', 'https://a01vipaff.huanqiutiaff.com/#/?code=y6dhTRFx'],
  ['神行', 'https://a01vipaff.shenxingaff.com/#/?code=sb7gf05b'],
  ['云界线', 'https://a01vipaff.yunjiexianaff.com/#/?code=VhWwFlMr'],
  ['宇宙云', 'https://wzjc.yuzoucloud.cc/#/?code=50k7pq4E'],
  ['飞V', 'https://varnexa.flyvaff.com/#/?code=4WuFiDyC'],
  ['梯子云', 'https://varnexa.ladderaff.com/#/?code=YbZWtcH5'],
  ['灵动云', 'https://varnexa.lingdongaff.com/#/?code=F7UxEXaY'],
  ['速界', 'https://work.speedworldaff.cc/#/?code=4LSDv7Qw'],
  ['光年梯', 'https://ggmq.gntaff.com/#/?code=PGWKvyWl'],
  ['浪网', 'https://varnexa.wavenetaff.com/#/?code=wd3PC2Dd'],
  ['边缘节点', 'https://erfdd.lonka.click/#/?code=KdpRYr5Q'],
  ['极连云', 'https://kdjhao.jlyvipaff.com/#/?code=CujGkODF'],
];

const brands = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'src/data/brands/brands.json'), 'utf8'));

let errors = 0;
if (brands.length !== 34) {
  console.error(`Expected 34 brands, found ${brands.length}`);
  errors++;
}

const expectedByName = new Map(EXPECTED_MAP);
const ids = new Set<string>();
const slugs = new Set<string>();
const seenNames = new Set<string>();

// Top 5 must stay strictly fixed in positions 1..5
for (let i = 0; i < 5; i++) {
  const [expectedName, expectedUrl] = EXPECTED_MAP[i];
  const b = brands[i];
  if (!b || b.name !== expectedName || b.affiliateUrl !== expectedUrl || b.displayPriority !== i + 1) {
    console.error(`Top-5 fixed order mismatch at #${i + 1}: got (${b?.name}, ${b?.affiliateUrl})`);
    errors++;
  }
}

// All 34 brands must match exact name -> affiliateUrl mapping with contiguous priority 1..34
brands.forEach((b: any, idx: number) => {
  const expectedUrl = expectedByName.get(b.name);
  if (!expectedUrl) {
    console.error(`Unexpected brand name: ${b.name}`);
    errors++;
  } else if (b.affiliateUrl !== expectedUrl) {
    console.error(`Affiliate URL mismatch for ${b.name}: got ${b.affiliateUrl}, expected ${expectedUrl}`);
    errors++;
  }
  if (b.displayPriority !== idx + 1) {
    console.error(`Non-contiguous displayPriority at index ${idx}: got ${b.displayPriority}`);
    errors++;
  }
  if (ids.has(b.id) || slugs.has(b.slug) || seenNames.has(b.name)) {
    console.error(`Duplicate id/slug/name: ${b.id} / ${b.slug} / ${b.name}`);
    errors++;
  }
  ids.add(b.id);
  slugs.add(b.slug);
  seenNames.add(b.name);
});

if (errors > 0) {
  console.error(`validate:brands FAILED with ${errors} error(s).`);
  process.exit(1);
}

console.log('validate:brands PASSED — All 34 brands, unique IDs/slugs, order, and exact affiliate URLs verified.');
