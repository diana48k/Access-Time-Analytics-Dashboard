import type { ThailandRegion } from "@/lib/types";

export type ProvinceMeta = {
  id: string;
  name: string;
  englishName: string;
  region: ThailandRegion;
  aliases?: string[];
};

const NORTH: ThailandRegion = "ภาคเหนือ";
const NORTHEAST: ThailandRegion = "ภาคตะวันออกเฉียงเหนือ";
const CENTRAL: ThailandRegion = "ภาคกลาง";
const EAST: ThailandRegion = "ภาคตะวันออก";
const WEST: ThailandRegion = "ภาคตะวันตก";
const SOUTH: ThailandRegion = "ภาคใต้";

export const THAILAND_PROVINCES: ProvinceMeta[] = [
  { id: "bkk", name: "กรุงเทพมหานคร", englishName: "Bangkok", region: CENTRAL, aliases: ["กรุงเทพ", "กทม", "รามอินทรา", "ลาดกระบัง", "บางนา"] },
  { id: "spk", name: "สมุทรปราการ", englishName: "Samut Prakan", region: CENTRAL, aliases: ["บางพลี", "เทพารักษ์", "บางเมือง"] },
  { id: "nbi", name: "นนทบุรี", englishName: "Nonthaburi", region: CENTRAL, aliases: ["ปากเกร็ด"] },
  { id: "pte", name: "ปทุมธานี", englishName: "Pathum Thani", region: CENTRAL, aliases: ["รังสิต"] },
  { id: "aya", name: "พระนครศรีอยุธยา", englishName: "Phra Nakhon Si Ayutthaya", region: CENTRAL, aliases: ["อยุธยา"] },
  { id: "atg", name: "อ่างทอง", englishName: "Ang Thong", region: CENTRAL },
  { id: "lri", name: "ลพบุรี", englishName: "Lop Buri", region: CENTRAL },
  { id: "sbr", name: "สิงห์บุรี", englishName: "Sing Buri", region: CENTRAL },
  { id: "cnt", name: "ชัยนาท", englishName: "Chai Nat", region: CENTRAL },
  { id: "sri", name: "สระบุรี", englishName: "Saraburi", region: CENTRAL },
  { id: "spb", name: "สุพรรณบุรี", englishName: "Suphan Buri", region: CENTRAL },
  { id: "npt", name: "นครปฐม", englishName: "Nakhon Pathom", region: CENTRAL },
  { id: "skn", name: "สมุทรสาคร", englishName: "Samut Sakhon", region: CENTRAL, aliases: ["มหาชัย"] },
  { id: "skm", name: "สมุทรสงคราม", englishName: "Samut Songkhram", region: CENTRAL },
  { id: "cbi", name: "ชลบุรี", englishName: "Chon Buri", region: EAST, aliases: ["พัทยา", "ศรีราชา", "แหลมฉบัง"] },
  { id: "ryg", name: "ระยอง", englishName: "Rayong", region: EAST },
  { id: "cti", name: "จันทบุรี", englishName: "Chanthaburi", region: EAST },
  { id: "trt", name: "ตราด", englishName: "Trat", region: EAST },
  { id: "cco", name: "ฉะเชิงเทรา", englishName: "Chachoengsao", region: EAST, aliases: ["แปดริ้ว"] },
  { id: "pri", name: "ปราจีนบุรี", englishName: "Prachin Buri", region: EAST },
  { id: "nyk", name: "นครนายก", englishName: "Nakhon Nayok", region: EAST },
  { id: "skw", name: "สระแก้ว", englishName: "Sa Kaeo", region: EAST },
  { id: "nma", name: "นครราชสีมา", englishName: "Nakhon Ratchasima", region: NORTHEAST, aliases: ["โคราช"] },
  { id: "brm", name: "บุรีรัมย์", englishName: "Buriram", region: NORTHEAST },
  { id: "srn", name: "สุรินทร์", englishName: "Surin", region: NORTHEAST },
  { id: "ssk", name: "ศรีสะเกษ", englishName: "Si Sa Ket", region: NORTHEAST },
  { id: "ubn", name: "อุบลราชธานี", englishName: "Ubon Ratchathani", region: NORTHEAST, aliases: ["อุบล"] },
  { id: "yst", name: "ยโสธร", englishName: "Yasothon", region: NORTHEAST },
  { id: "cpm", name: "ชัยภูมิ", englishName: "Chaiyaphum", region: NORTHEAST },
  { id: "acr", name: "อำนาจเจริญ", englishName: "Amnat Charoen", region: NORTHEAST },
  { id: "bkn", name: "บึงกาฬ", englishName: "Bueng Kan", region: NORTHEAST },
  { id: "nbp", name: "หนองบัวลำภู", englishName: "Nong Bua Lam Phu", region: NORTHEAST },
  { id: "kkn", name: "ขอนแก่น", englishName: "Khon Kaen", region: NORTHEAST },
  { id: "udn", name: "อุดรธานี", englishName: "Udon Thani", region: NORTHEAST, aliases: ["อุดร"] },
  { id: "lei", name: "เลย", englishName: "Loei", region: NORTHEAST },
  { id: "nki", name: "หนองคาย", englishName: "Nong Khai", region: NORTHEAST },
  { id: "mkm", name: "มหาสารคาม", englishName: "Maha Sarakham", region: NORTHEAST },
  { id: "ret", name: "ร้อยเอ็ด", englishName: "Roi Et", region: NORTHEAST },
  { id: "ksn", name: "กาฬสินธุ์", englishName: "Kalasin", region: NORTHEAST },
  { id: "snk", name: "สกลนคร", englishName: "Sakon Nakhon", region: NORTHEAST },
  { id: "npm", name: "นครพนม", englishName: "Nakhon Phanom", region: NORTHEAST },
  { id: "mdh", name: "มุกดาหาร", englishName: "Mukdahan", region: NORTHEAST },
  { id: "cmi", name: "เชียงใหม่", englishName: "Chiang Mai", region: NORTH },
  { id: "lpn", name: "ลำพูน", englishName: "Lamphun", region: NORTH },
  { id: "lpg", name: "ลำปาง", englishName: "Lampang", region: NORTH },
  { id: "utd", name: "อุตรดิตถ์", englishName: "Uttaradit", region: NORTH },
  { id: "pre", name: "แพร่", englishName: "Phrae", region: NORTH },
  { id: "nan", name: "น่าน", englishName: "Nan", region: NORTH },
  { id: "pyo", name: "พะเยา", englishName: "Phayao", region: NORTH },
  { id: "cri", name: "เชียงราย", englishName: "Chiang Rai", region: NORTH },
  { id: "msn", name: "แม่ฮ่องสอน", englishName: "Mae Hong Son", region: NORTH },
  { id: "nsn", name: "นครสวรรค์", englishName: "Nakhon Sawan", region: NORTH },
  { id: "uti", name: "อุทัยธานี", englishName: "Uthai Thani", region: NORTH },
  { id: "kpt", name: "กำแพงเพชร", englishName: "Kamphaeng Phet", region: NORTH },
  { id: "sti", name: "สุโขทัย", englishName: "Sukhothai", region: NORTH },
  { id: "plk", name: "พิษณุโลก", englishName: "Phitsanulok", region: NORTH },
  { id: "pct", name: "พิจิตร", englishName: "Phichit", region: NORTH },
  { id: "pnb", name: "เพชรบูรณ์", englishName: "Phetchabun", region: NORTH },
  { id: "tak", name: "ตาก", englishName: "Tak", region: WEST },
  { id: "rbr", name: "ราชบุรี", englishName: "Ratchaburi", region: WEST },
  { id: "kri", name: "กาญจนบุรี", englishName: "Kanchanaburi", region: WEST },
  { id: "pbi", name: "เพชรบุรี", englishName: "Phetchaburi", region: WEST },
  { id: "pkn", name: "ประจวบคีรีขันธ์", englishName: "Prachuap Khiri Khan", region: WEST, aliases: ["หัวหิน"] },
  { id: "nrt", name: "นครศรีธรรมราช", englishName: "Nakhon Si Thammarat", region: SOUTH },
  { id: "kbi", name: "กระบี่", englishName: "Krabi", region: SOUTH },
  { id: "pna", name: "พังงา", englishName: "Phangnga", region: SOUTH },
  { id: "pkt", name: "ภูเก็ต", englishName: "Phuket", region: SOUTH },
  { id: "sni", name: "สุราษฎร์ธานี", englishName: "Surat Thani", region: SOUTH, aliases: ["สุราษฎร์"] },
  { id: "rng", name: "ระนอง", englishName: "Ranong", region: SOUTH },
  { id: "cpn", name: "ชุมพร", englishName: "Chumphon", region: SOUTH },
  { id: "ska", name: "สงขลา", englishName: "Songkhla", region: SOUTH, aliases: ["หาดใหญ่"] },
  { id: "stn", name: "สตูล", englishName: "Satun", region: SOUTH },
  { id: "trg", name: "ตรัง", englishName: "Trang", region: SOUTH },
  { id: "plg", name: "พัทลุง", englishName: "Phatthalung", region: SOUTH },
  { id: "ptn", name: "ปัตตานี", englishName: "Pattani", region: SOUTH },
  { id: "yla", name: "ยะลา", englishName: "Yala", region: SOUTH },
  { id: "nwt", name: "นราธิวาส", englishName: "Narathiwat", region: SOUTH },
];

export const PROVINCE_BY_ID = new Map(THAILAND_PROVINCES.map((province) => [province.id, province]));
export const PROVINCE_BY_ENGLISH_NAME = new Map(THAILAND_PROVINCES.map((province) => [province.englishName, province]));

const searchableProvinces = THAILAND_PROVINCES.flatMap((province) =>
  [province.name, ...(province.aliases || [])].map((alias) => ({ alias: alias.toLowerCase(), province })),
).sort((a, b) => b.alias.length - a.alias.length);

export function inferProvince(area: string) {
  const normalized = area.toLowerCase().replace(/\s+/g, " ").trim();
  if (!normalized || normalized === "-") return undefined;
  return searchableProvinces.find(({ alias }) => normalized.includes(alias))?.province;
}
