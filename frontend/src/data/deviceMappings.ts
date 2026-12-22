export interface BrandMapEntry {
  hardwareModel: string
  market: string
  regionCode: string
}

export interface ColorMapEntry {
  colorCode: string
  color: string
  attributeValue: string
}

export interface DeviceMappingRecord {
  bdid: string
  board: string
  cpid: string
  deviceSku: string
  marketingName: string
  series: string
  brandMaps: BrandMapEntry[]
  colorMaps: ColorMapEntry[]
}

const col = (
  colorCode: string,
  color: string,
  attributeValue = `颜色: ${color}`
): ColorMapEntry => ({
  colorCode,
  color,
  attributeValue,
})

const brand = (hardwareModel: string, market = '', regionCode = ''): BrandMapEntry => ({
  hardwareModel,
  market,
  regionCode,
})

const RAW_DEVICE_MAPPINGS: DeviceMappingRecord[] = [
  {
    bdid: '0x8900',
    board: 'm68ap',
    cpid: '0x00',
    deviceSku: 'iPhone1,1',
    marketingName: 'iPhone 2G',
    series: '',
    brandMaps: [brand('M68AP')],
    colorMaps: [],
  },
  {
    bdid: '0x8900',
    board: 'n82ap',
    cpid: '0x04',
    deviceSku: 'iPhone1,2',
    marketingName: 'iPhone 3G',
    series: '',
    brandMaps: [brand('N82AP'), brand('N82AP', '中国大陆', 'CH/A')],
    colorMaps: [],
  },
  {
    bdid: '0x8920',
    board: 'n88ap',
    cpid: '0x00',
    deviceSku: 'iPhone2,1',
    marketingName: 'iPhone 3Gs',
    series: '',
    brandMaps: [brand('N88AP'), brand('N88AP', '中国大陆', 'CH/A')],
    colorMaps: [],
  },
  {
    bdid: '0x8930',
    board: 'n90ap',
    cpid: '0x00',
    deviceSku: 'iPhone3,1',
    marketingName: 'iPhone 4 (GSM)',
    series: '',
    brandMaps: [brand('N90AP', 'GSM')],
    colorMaps: [],
  },
  {
    bdid: '0x8930',
    board: 'n90bap',
    cpid: '0x04',
    deviceSku: 'iPhone3,2',
    marketingName: 'iPhone 4 (GSM) R2 2012',
    series: '',
    brandMaps: [brand('N90BAP', 'GSM, 2011')],
    colorMaps: [],
  },
  {
    bdid: '0x8930',
    board: 'n92ap',
    cpid: '0x06',
    deviceSku: 'iPhone3,3',
    marketingName: 'iPhone 4 (CDMA)',
    series: '',
    brandMaps: [brand('N92AP', 'CDMA')],
    colorMaps: [],
  },
  {
    bdid: '0x8940',
    board: 'n94ap',
    cpid: '0x08',
    deviceSku: 'iPhone4,1',
    marketingName: 'iPhone 4s',
    series: '',
    brandMaps: [brand('N94AP', 'GSM'), brand('N94AP', 'CDMA')],
    colorMaps: [],
  },
  {
    bdid: '0x8950',
    board: 'n41ap',
    cpid: '0x00',
    deviceSku: 'iPhone5,1',
    marketingName: 'iPhone 5 (GSM)',
    series: '',
    brandMaps: [brand('N41AP', 'GSM')],
    colorMaps: [],
  },
  {
    bdid: '0x8950',
    board: 'n42ap',
    cpid: '0x02',
    deviceSku: 'iPhone5,2',
    marketingName: 'iPhone 5 (Global)',
    series: '',
    brandMaps: [brand('N42AP', 'GSM'), brand('N42AP', 'CDMA')],
    colorMaps: [],
  },
  {
    bdid: '0x8950',
    board: 'n48ap',
    cpid: '0x0A',
    deviceSku: 'iPhone5,3',
    marketingName: 'iPhone 5c (GSM)',
    series: '',
    brandMaps: [brand('N48AP', 'CDMA'), brand('N48AP', 'CDMA, 中国电信')],
    colorMaps: [],
  },
  {
    bdid: '0x8950',
    board: 'n49ap',
    cpid: '0x0E',
    deviceSku: 'iPhone5,4',
    marketingName: 'iPhone 5c (Global)',
    series: '',
    brandMaps: [
      brand('N49AP', 'GSM'),
      brand('N49AP', 'LTE, 中国移动'),
      brand('N49AP', 'GSM, 中国联通'),
      brand('N49AP', 'LTE'),
    ],
    colorMaps: [],
  },
  {
    bdid: '0x8960',
    board: 'n51ap',
    cpid: '0x00',
    deviceSku: 'iPhone6,1',
    marketingName: 'iPhone 5s (GSM)',
    series: '',
    brandMaps: [brand('N51AP', 'CDMA'), brand('N51AP', 'CDMA, 中国电信')],
    colorMaps: [],
  },
  {
    bdid: '0x8960',
    board: 'n53ap',
    cpid: '0x02',
    deviceSku: 'iPhone6,2',
    marketingName: 'iPhone 5s (Global)',
    series: '',
    brandMaps: [
      brand('N53AP', 'GSM'),
      brand('N53AP', 'LTE, 中国移动'),
      brand('N53AP', 'GSM, 中国联通'),
      brand('N53AP', 'LTE'),
    ],
    colorMaps: [],
  },
  {
    bdid: '0x7000',
    board: 'n56ap',
    cpid: '0x04',
    deviceSku: 'iPhone7,1',
    marketingName: 'iPhone 6 Plus',
    series: 'iPhone 6 Series / iPhone 6 Plus',
    brandMaps: [brand('N56AP', '美国', 'LL/A'), brand('N56AP'), brand('N56AP', '中国移动')],
    colorMaps: [],
  },
  {
    bdid: '0x7000',
    board: 'n61ap',
    cpid: '0x06',
    deviceSku: 'iPhone7,2',
    marketingName: 'iPhone 6',
    series: 'iPhone 6 Series / iPhone 6',
    brandMaps: [brand('N61AP', '美国', 'LL/A'), brand('N61AP'), brand('N61AP', '中国移动')],
    colorMaps: [],
  },
  {
    bdid: '0x8000',
    board: 'n71ap',
    cpid: '0x04',
    deviceSku: 'iPhone8,1',
    marketingName: 'iPhone 6s',
    series: 'iPhone 6 Series / iPhone 6s',
    brandMaps: [brand('N71AP'), brand('N71AP', '中国大陆', 'CH/A'), brand('N71AP', '中国移动')],
    colorMaps: [col('1', 'Space Gray'), col('4', 'Rose Gold'), col('#e1ccb7', 'Gold')],
  },
  {
    bdid: '0x8003',
    board: 'n71map',
    cpid: '0x04',
    deviceSku: 'iPhone8,1',
    marketingName: 'iPhone 6s',
    series: 'iPhone 6 Series / iPhone 6s',
    brandMaps: [],
    colorMaps: [col('1', 'Space Gray'), col('4', 'Rose Gold'), col('#e1ccb7', 'Gold')],
  },
  {
    bdid: '0x8000',
    board: 'n66ap',
    cpid: '0x06',
    deviceSku: 'iPhone8,2',
    marketingName: 'iPhone 6s Plus',
    series: 'iPhone 6 Series / iPhone 6s Plus',
    brandMaps: [brand('N66AP'), brand('N66AP', '中国大陆', 'CH/A'), brand('N66AP', '中国移动')],
    colorMaps: [col('1', 'Space Gray'), col('4', 'Rose Gold')],
  },
  {
    bdid: '0x8003',
    board: 'n66map',
    cpid: '0x06',
    deviceSku: 'iPhone8,2',
    marketingName: 'iPhone 6s Plus',
    series: 'iPhone 6 Series / iPhone 6s Plus',
    brandMaps: [],
    colorMaps: [col('1', 'Space Gray'), col('4', 'Rose Gold')],
  },
  {
    bdid: '0x8003',
    board: 'n69ap',
    cpid: '0x02',
    deviceSku: 'iPhone8,4',
    marketingName: 'iPhone SE (1st gen)',
    series: '',
    brandMaps: [brand('N69AP', '美国', 'LL/A'), brand('N69AP'), brand('N69AP', '中国移动')],
    colorMaps: [],
  },
  {
    bdid: '0x8000',
    board: 'n69uap',
    cpid: '0x02',
    deviceSku: 'iPhone8,4',
    marketingName: 'iPhone SE (1st gen)',
    series: '',
    brandMaps: [],
    colorMaps: [],
  },
  {
    bdid: '0x8010',
    board: 'd10ap',
    cpid: '0x08',
    deviceSku: 'iPhone9,1',
    marketingName: 'iPhone 7 (Global)',
    series: '',
    brandMaps: [brand('D10AP'), brand('D10AP', '日本', 'J/A'), brand('D10AP', '中国移动')],
    colorMaps: [
      col('1', 'Black'),
      col('2', 'Silver'),
      col('3', 'Gold'),
      col('4', 'Rose Gold'),
      col('5', 'Jet Black', ''),
      col('6', 'Red'),
    ],
  },
  {
    bdid: '0x8010',
    board: 'd11ap',
    cpid: '0x0A',
    deviceSku: 'iPhone9,2',
    marketingName: 'iPhone 7 Plus (Global)',
    series: '',
    brandMaps: [brand('D11AP'), brand('D11AP', '日本', 'J/A'), brand('D11AP', '中国移动')],
    colorMaps: [
      col('1', 'Black'),
      col('2', 'Silver'),
      col('3', 'Gold'),
      col('4', 'Rose Gold'),
      col('5', 'Jet Black', ''),
      col('6', 'Red'),
    ],
  },
  {
    bdid: '0x8010',
    board: 'd101ap',
    cpid: '0x0C',
    deviceSku: 'iPhone9,3',
    marketingName: 'iPhone 7 (GSM)',
    series: '',
    brandMaps: [brand('D101AP', 'GSM')],
    colorMaps: [
      col('1', 'Black'),
      col('2', 'Silver'),
      col('3', 'Gold'),
      col('4', 'Rose Gold'),
      col('5', 'Jet Black', ''),
      col('6', 'Red'),
    ],
  },
  {
    bdid: '0x8010',
    board: 'd111ap',
    cpid: '0x0E',
    deviceSku: 'iPhone9,4',
    marketingName: 'iPhone 7 Plus (GSM)',
    series: '',
    brandMaps: [brand('D111AP', 'GSM')],
    colorMaps: [
      col('1', 'Black'),
      col('2', 'Silver'),
      col('3', 'Gold'),
      col('4', 'Rose Gold'),
      col('5', 'Jet Black', ''),
      col('6', 'Red'),
    ],
  },
  {
    bdid: '0x8015',
    board: 'd20ap',
    cpid: '0x02',
    deviceSku: 'iPhone10,1',
    marketingName: 'iPhone 8 (Global)',
    series: '',
    brandMaps: [brand('D20AP'), brand('D20AP', '日本', 'J/A'), brand('D20AP', '中国移动')],
    colorMaps: [
      col('6', 'Red'),
      col('1', 'Space Gray'),
      col('2', 'Silver'),
      col('3', 'Gold'),
      col('7', 'Gold'),
      col('8', 'Space Gray'),
    ],
  },
  {
    bdid: '0x8015',
    board: 'd21ap',
    cpid: '0x04',
    deviceSku: 'iPhone10,2',
    marketingName: 'iPhone 8 Plus (Global)',
    series: '',
    brandMaps: [brand('D21AP'), brand('D21AP', '日本', 'J/A'), brand('D21AP', '中国移动')],
    colorMaps: [
      col('1', 'Space Gray'),
      col('2', 'Silver'),
      col('3', 'Gold'),
      col('6', 'Red'),
      col('7', 'Gold'),
      col('8', 'Space Gray'),
    ],
  },
  {
    bdid: '0x8015',
    board: 'd22ap',
    cpid: '0x06',
    deviceSku: 'iPhone10,3',
    marketingName: 'iPhone X (Global)',
    series: '',
    brandMaps: [brand('D22AP'), brand('D22AP', '日本', 'J/A'), brand('D22AP', '中国移动')],
    colorMaps: [col('1', 'Space Gray'), col('2', 'Silver')],
  },
  {
    bdid: '0x8015',
    board: 'd201ap',
    cpid: '0x0A',
    deviceSku: 'iPhone10,4',
    marketingName: 'iPhone 8 (GSM)',
    series: '',
    brandMaps: [brand('D201AP', 'GSM')],
    colorMaps: [
      col('6', 'Red'),
      col('1', 'Space Gray'),
      col('2', 'Silver'),
      col('3', 'Gold'),
      col('7', 'Gold'),
      col('8', 'Space Gray'),
    ],
  },
  {
    bdid: '0x8015',
    board: 'd211ap',
    cpid: '0x0C',
    deviceSku: 'iPhone10,5',
    marketingName: 'iPhone 8 Plus (GSM)',
    series: '',
    brandMaps: [brand('D211AP', 'GSM')],
    colorMaps: [
      col('1', 'Space Gray'),
      col('2', 'Silver'),
      col('3', 'Gold'),
      col('6', 'Red'),
      col('7', 'Gold'),
      col('8', 'Space Gray'),
    ],
  },
  {
    bdid: '0x8015',
    board: 'd221ap',
    cpid: '0x0E',
    deviceSku: 'iPhone10,6',
    marketingName: 'iPhone X (GSM)',
    series: '',
    brandMaps: [brand('D221AP', 'GSM')],
    colorMaps: [col('1', 'Space Gray'), col('2', 'Silver')],
  },
  {
    bdid: '0x8020',
    board: 'd321ap',
    cpid: '0x0E',
    deviceSku: 'iPhone11,2',
    marketingName: 'iPhone XS',
    series: 'iPhone X Series / iPhone XS',
    brandMaps: [
      brand('D321AP', '美国', 'LL/A'),
      brand('D321AP', 'GSM'),
      brand('D321AP', '日本', 'J/A'),
      brand('D321AP', '中国大陆', 'CH/A'),
      brand('D321AP', '中国移动'),
    ],
    colorMaps: [col('1', 'Space Gray'), col('2', 'Silver'), col('4', 'Gold')],
  },
  {
    bdid: '0x8020',
    board: 'd331ap',
    cpid: '0x0A',
    deviceSku: 'iPhone11,4',
    marketingName: 'iPhone XS Max (China)',
    series: '',
    brandMaps: [brand('D331AP', '中国移动')],
    colorMaps: [col('1', 'Space Gray'), col('2', 'Silver'), col('4', 'Gold')],
  },
  {
    bdid: '0x8020',
    board: 'd331pap',
    cpid: '0x1A',
    deviceSku: 'iPhone11,6',
    marketingName: 'iPhone XS Max',
    series: 'iPhone X Series / iPhone XS Max',
    brandMaps: [
      brand('D331pAP', '美国', 'LL/A'),
      brand('D331pAP', 'GSM'),
      brand('D331pAP', '日本', 'J/A'),
      brand('D331pAP', '中国大陆', 'CH/A'),
    ],
    colorMaps: [col('1', 'Space Gray'), col('2', 'Silver'), col('4', 'Gold')],
  },
  {
    bdid: '0x8020',
    board: 'n841ap',
    cpid: '0x0C',
    deviceSku: 'iPhone11,8',
    marketingName: 'iPhone XR',
    series: 'iPhone X Series / iPhone XR',
    brandMaps: [
      brand('N841AP', '美国', 'LL/A'),
      brand('N841AP', 'GSM'),
      brand('N841AP', '日本', 'J/A'),
      brand('N841AP', '中国大陆', 'CH/A'),
      brand('N841AP', '中国移动'),
    ],
    colorMaps: [
      col('1', 'Black'),
      col('2', 'White'),
      col('6', 'Red'),
      col('7', 'Yellow'),
      col('8', 'Coral'),
      col('9', 'Blue'),
    ],
  },
  {
    bdid: '0x8030',
    board: 'n104ap',
    cpid: '0x04',
    deviceSku: 'iPhone12,1',
    marketingName: 'iPhone 11',
    series: 'iPhone 11 Series / iPhone 11',
    brandMaps: [
      brand('N104AP', '美国', 'LL/A'),
      brand('N104AP', '中国大陆', 'CH/A'),
      brand('N104AP', '香港', 'ZA/A'),
      brand('N104AP', '其他国家和地区'),
    ],
    colorMaps: [
      col('1', 'Black'),
      col('17', 'Purple'),
      col('18', 'Green'),
      col('2', 'White'),
      col('6', 'Red'),
      col('7', 'Yellow'),
    ],
  },
  {
    bdid: '0x8030',
    board: 'd421ap',
    cpid: '0x06',
    deviceSku: 'iPhone12,3',
    marketingName: 'iPhone 11 Pro',
    series: 'iPhone 11 Series / iPhone 11 Pro',
    brandMaps: [
      brand('D421AP', '美国', 'LL/A'),
      brand('D421AP', '中国大陆', 'CH/A'),
      brand('D421AP', '香港', 'ZA/A'),
      brand('D421AP', '其他国家和地区'),
    ],
    colorMaps: [
      col('1', 'Space Gray'),
      col('18', 'Midnight Green'),
      col('2', 'Silver'),
      col('4', 'Gold'),
    ],
  },
  {
    bdid: '0x8030',
    board: 'd431ap',
    cpid: '0x02',
    deviceSku: 'iPhone12,5',
    marketingName: 'iPhone 11 Pro Max',
    series: 'iPhone 11 Series / iPhone 11 Pro Max',
    brandMaps: [
      brand('D431AP', '美国', 'LL/A'),
      brand('D431AP', '中国大陆', 'CH/A'),
      brand('D431AP', '香港', 'ZA/A'),
      brand('D431AP', '其他国家和地区'),
    ],
    colorMaps: [
      col('1', 'Space Gray'),
      col('18', 'Midnight Green'),
      col('2', 'Silver'),
      col('4', 'Gold'),
    ],
  },
  {
    bdid: '0x8030',
    board: 'd79ap',
    cpid: '0x10',
    deviceSku: 'iPhone12,8',
    marketingName: 'iPhone SE (2nd gen)',
    series: '',
    brandMaps: [
      brand('D79AP', '美国', 'LL/A'),
      brand('D79AP', '中国大陆', 'CH/A'),
      brand('D79AP', '其他国家和地区'),
    ],
    colorMaps: [col('1', 'Black'), col('2', 'White'), col('6', 'Red')],
  },
  {
    bdid: '0x8101',
    board: 'd52gap',
    cpid: '0x0A',
    deviceSku: 'iPhone13,1',
    marketingName: 'iPhone 12 mini',
    series: 'iPhone 12 Series / iPhone 12 mini',
    brandMaps: [
      brand('D52gAP', '美国', 'LL/A'),
      brand('D52gAP', '日本', 'J/A'),
      brand('D52gAP', '中国大陆', 'CH/A'),
      brand('D52gAP', '其他国家和地区'),
    ],
    colorMaps: [
      col('1', 'Black'),
      col('17', 'Purple'),
      col('18', 'Green'),
      col('2', 'White'),
      col('6', 'Red'),
      col('9', 'Blue'),
    ],
  },
  {
    bdid: '0x8101',
    board: 'd53gap',
    cpid: '0x0C',
    deviceSku: 'iPhone13,2',
    marketingName: 'iPhone 12',
    series: 'iPhone 12 Series / iPhone 12',
    brandMaps: [
      brand('D53gAP', '美国', 'LL/A'),
      brand('D53gAP', '日本', 'J/A'),
      brand('D53gAP', '中国大陆', 'CH/A'),
      brand('D53gAP', '香港', 'ZA/A'),
      brand('D53gAP', '其他国家和地区'),
    ],
    colorMaps: [
      col('1', 'Black'),
      col('17', 'Purple'),
      col('18', 'Green'),
      col('2', 'White'),
      col('6', 'Red'),
      col('9', 'Blue'),
    ],
  },
  {
    bdid: '0x8101',
    board: 'd53pap',
    cpid: '0x0E',
    deviceSku: 'iPhone13,3',
    marketingName: 'iPhone 12 Pro',
    series: 'iPhone 12 Series / iPhone 12 Pro',
    brandMaps: [
      brand('D53pAP', '美国', 'LL/A'),
      brand('D53pAP', '日本', 'J/A'),
      brand('D53pAP', '中国大陆', 'CH/A'),
      brand('D53pAP', '香港', 'ZA/A'),
      brand('D53pAP', '其他国家和地区'),
    ],
    colorMaps: [col('1', 'Graphite'), col('2', 'Silver'), col('3', 'Gold'), col('9', 'Pacific Blue')],
  },
  {
    bdid: '0x8101',
    board: 'd54pap',
    cpid: '0x08',
    deviceSku: 'iPhone13,4',
    marketingName: 'iPhone 12 Pro Max',
    series: 'iPhone 12 Series / iPhone 12 Pro Max',
    brandMaps: [
      brand('D54pAP', '美国', 'LL/A'),
      brand('D54pAP', '日本', 'J/A'),
      brand('D54pAP', '中国大陆', 'CH/A'),
      brand('D54pAP', '香港', 'ZA/A'),
      brand('D54pAP', '其他国家和地区'),
    ],
    colorMaps: [col('1', 'Graphite'), col('2', 'Silver'), col('3', 'Gold'), col('9', 'Pacific Blue')],
  },
  {
    bdid: '0x8110',
    board: 'd63ap',
    cpid: '0x0C',
    deviceSku: 'iPhone14,2',
    marketingName: 'iPhone 13 Pro',
    series: 'iPhone 13 Series / iPhone 13 Pro',
    brandMaps: [
      brand('D63AP', '美国', 'LL/A'),
      brand('D63AP', '日本', 'J/A'),
      brand('D63AP', '中国大陆', 'CH/A'),
      brand('D63AP', '香港', 'ZA/A'),
      brand('D63AP', '亚美尼亚, 白俄罗斯, 哈萨克斯坦, 吉尔吉斯斯坦, 俄罗斯'),
      brand('D63AP', '其他国家和地区'),
    ],
    colorMaps: [
      col('1', 'Graphite'),
      col('18', 'Alpine Green'),
      col('2', 'Silver'),
      col('3', 'Gold'),
      col('9', 'Sierra Blue'),
    ],
  },
  {
    bdid: '0x8110',
    board: 'd64ap',
    cpid: '0x0E',
    deviceSku: 'iPhone14,3',
    marketingName: 'iPhone 13 Pro Max',
    series: 'iPhone 13 Series / iPhone 13 Pro Max',
    brandMaps: [
      brand('D64AP', '美国', 'LL/A'),
      brand('D64AP', '日本', 'J/A'),
      brand('D64AP', '中国大陆', 'CH/A'),
      brand('D64AP', '香港', 'ZA/A'),
      brand('D64AP', '亚美尼亚, 白俄罗斯, 哈萨克斯坦, 吉尔吉斯斯坦, 俄罗斯'),
      brand('D64AP', '其他国家和地区'),
    ],
    colorMaps: [
      col('1', 'Graphite'),
      col('18', 'Alpine Green'),
      col('2', 'Silver'),
      col('3', 'Gold'),
      col('9', 'Sierra Blue'),
    ],
  },
  {
    bdid: '0x8110',
    board: 'd16ap',
    cpid: '0x08',
    deviceSku: 'iPhone14,4',
    marketingName: 'iPhone 13 mini',
    series: 'iPhone 13 Series / iPhone 13 mini',
    brandMaps: [
      brand('D16AP', '美国', 'LL/A'),
      brand('D16AP', '日本', 'J/A'),
      brand('D16AP', '中国大陆', 'CH/A'),
      brand('D16AP', '亚美尼亚, 白俄罗斯, 哈萨克斯坦, 吉尔吉斯斯坦, 俄罗斯'),
      brand('D16AP', '其他国家和地区'),
    ],
    colorMaps: [
      col('1', 'Midnight'),
      col('18', 'Green'),
      col('2', 'Starlight'),
      col('4', 'Pink'),
      col('6', 'Red'),
      col('9', 'Blue'),
    ],
  },
  {
    bdid: '0x8110',
    board: 'd17ap',
    cpid: '0x0A',
    deviceSku: 'iPhone14,5',
    marketingName: 'iPhone 13',
    series: 'iPhone 13 Series / iPhone 13',
    brandMaps: [
      brand('D17AP', '美国', 'LL/A'),
      brand('D17AP', '日本', 'J/A'),
      brand('D17AP', '中国大陆', 'CH/A'),
      brand('D17AP', '香港', 'ZA/A'),
      brand('D17AP', '亚美尼亚, 白俄罗斯, 哈萨克斯坦, 吉尔吉斯斯坦, 俄罗斯'),
      brand('D17AP', '其他国家和地区'),
    ],
    colorMaps: [
      col('1', 'Midnight'),
      col('18', 'Green'),
      col('2', 'Starlight'),
      col('4', 'Pink'),
      col('6', 'Red'),
      col('9', 'Blue'),
    ],
  },
  {
    bdid: '0x8110',
    board: 'd49ap',
    cpid: '0x10',
    deviceSku: 'iPhone14,6',
    marketingName: 'iPhone SE (3rd gen)',
    series: 'iPhone SE Series / iPhone SE 3',
    brandMaps: [
      brand('D49AP', '美国', 'LL/A'),
      brand('D49AP', '日本', 'J/A'),
      brand('D49AP', '亚美尼亚, 白俄罗斯, 哈萨克斯坦, 吉尔吉斯斯坦, 俄罗斯'),
      brand('D49AP', '中国大陆', 'CH/A'),
      brand('D49AP', '其他国家和地区'),
    ],
    colorMaps: [col('1', 'Midnight'), col('2', 'Starlight'), col('6', 'Red')],
  },
  {
    bdid: '0x8110',
    board: 'd27ap',
    cpid: '0x18',
    deviceSku: 'iPhone14,7',
    marketingName: 'iPhone 14',
    series: 'iPhone 14 Series / iPhone 14',
    brandMaps: [
      brand('D27AP', '美国', 'LL/A'),
      brand('D27AP', '日本', 'J/A'),
      brand('D27AP', '亚美尼亚, 白俄罗斯, 哈萨克斯坦, 吉尔吉斯斯坦, 俄罗斯'),
      brand('D27AP', '中国大陆', 'CH/A'),
      brand('D27AP', '香港', 'ZA/A'),
      brand('D27AP', '其他国家和地区'),
    ],
    colorMaps: [
      col('1', 'Midnight'),
      col('17', 'Purple'),
      col('2', 'Starlight'),
      col('6', 'Red'),
      col('7', 'Yellow'),
      col('9', 'Blue'),
    ],
  },
  {
    bdid: '0x8110',
    board: 'd28ap',
    cpid: '0x1A',
    deviceSku: 'iPhone14,8',
    marketingName: 'iPhone 14 Plus',
    series: 'iPhone 14 Series / iPhone 14 Plus',
    brandMaps: [
      brand('D28AP', '美国', 'LL/A'),
      brand('D28AP', '日本', 'J/A'),
      brand('D28AP', '亚美尼亚, 白俄罗斯, 哈萨克斯坦, 吉尔吉斯斯坦, 俄罗斯'),
      brand('D28AP', '中国大陆', 'CH/A'),
      brand('D28AP', '香港', 'ZA/A'),
      brand('D28AP', '其他国家和地区'),
    ],
    colorMaps: [
      col('1', 'Midnight'),
      col('17', 'Purple'),
      col('2', 'Starlight'),
      col('6', 'Red'),
      col('7', 'Yellow'),
      col('9', 'Blue'),
    ],
  },
  {
    bdid: '0x8120',
    board: 'd73ap',
    cpid: '0x0C',
    deviceSku: 'iPhone15,2',
    marketingName: 'iPhone 14 Pro',
    series: 'iPhone 14 Series / iPhone 14 Pro',
    brandMaps: [
      brand('D73AP', '美国', 'LL/A'),
      brand('D73AP', '日本', 'J/A'),
      brand('D73AP', '亚美尼亚, 白俄罗斯, 哈萨克斯坦, 吉尔吉斯斯坦, 俄罗斯'),
      brand('D73AP', '中国大陆', 'CH/A'),
      brand('D73AP', '香港', 'ZA/A'),
      brand('D73AP', '其他国家和地区'),
    ],
    colorMaps: [
      col('1', 'Space Black'),
      col('17', 'Deep Purple'),
      col('2', 'Silver'),
      col('3', 'Gold'),
    ],
  },
  {
    bdid: '0x8120',
    board: 'd74ap',
    cpid: '0x0E',
    deviceSku: 'iPhone15,3',
    marketingName: 'iPhone 14 Pro Max',
    series: 'iPhone 14 Series / iPhone 14 Pro Max',
    brandMaps: [
      brand('D74AP', '美国', 'LL/A'),
      brand('D74AP', '日本', 'J/A'),
      brand('D74AP', '亚美尼亚, 白俄罗斯, 哈萨克斯坦, 吉尔吉斯斯坦, 俄罗斯'),
      brand('D74AP', '中国大陆', 'CH/A'),
      brand('D74AP', '香港', 'ZA/A'),
      brand('D74AP', '其他国家和地区'),
    ],
    colorMaps: [
      col('1', 'Space Black'),
      col('17', 'Deep Purple'),
      col('2', 'Silver'),
      col('3', 'Gold'),
    ],
  },
  {
    bdid: '0x8120',
    board: 'd37ap',
    cpid: '0x08',
    deviceSku: 'iPhone15,4',
    marketingName: 'iPhone 15',
    series: 'iPhone 15 Series / iPhone 15',
    brandMaps: [
      brand('D37AP', '美国', 'LL/A'),
      brand('D37AP', '日本', 'J/A'),
      brand('D37AP', '中国大陆', 'CH/A'),
      brand('D37AP', '香港', 'ZA/A'),
      brand('D37AP', '其他国家和地区'),
    ],
    colorMaps: [
      col('1', 'Black'),
      col('18', 'Green'),
      col('4', 'Pink'),
      col('7', 'Yellow'),
      col('9', 'Blue'),
    ],
  },
  {
    bdid: '0x8120',
    board: 'd38ap',
    cpid: '0x0A',
    deviceSku: 'iPhone15,5',
    marketingName: 'iPhone 15 Plus',
    series: 'iPhone 15 Series / iPhone 15 Plus',
    brandMaps: [
      brand('D38AP', '美国', 'LL/A'),
      brand('D38AP', '日本', 'J/A'),
      brand('D38AP', '中国大陆', 'CH/A'),
      brand('D38AP', '香港', 'ZA/A'),
      brand('D38AP', '其他国家和地区'),
    ],
    colorMaps: [
      col('1', 'Black'),
      col('18', 'Green'),
      col('4', 'Pink'),
      col('7', 'Yellow'),
      col('9', 'Blue'),
    ],
  },
  {
    bdid: '0x8130',
    board: 'd83ap',
    cpid: '0x04',
    deviceSku: 'iPhone16,1',
    marketingName: 'iPhone 15 Pro',
    series: 'iPhone 15 Series / iPhone 15 Pro',
    brandMaps: [
      brand('D83AP', '美国', 'LL/A'),
      brand('D83AP', '日本', 'J/A'),
      brand('D83AP', '中国大陆', 'CH/A'),
      brand('D83AP', '香港', 'ZA/A'),
      brand('D83AP', '其他国家和地区'),
    ],
    colorMaps: [
      col('1', 'Black Titanium'),
      col('2', 'White Titanium'),
      col('5', 'Natural Titanium'),
      col('9', 'Blue Titanium'),
    ],
  },
  {
    bdid: '0x8130',
    board: 'd84ap',
    cpid: '0x06',
    deviceSku: 'iPhone16,2',
    marketingName: 'iPhone 15 Pro Max',
    series: 'iPhone 15 Series / iPhone 15 Pro Max',
    brandMaps: [
      brand('D84AP', '美国', 'LL/A'),
      brand('D84AP', '日本', 'J/A'),
      brand('D84AP', '中国大陆', 'CH/A'),
      brand('D84AP', '香港', 'ZA/A'),
      brand('D84AP', '其他国家和地区'),
    ],
    colorMaps: [
      col('1', 'Black Titanium'),
      col('2', 'White Titanium'),
      col('5', 'Natural Titanium'),
      col('9', 'Blue Titanium'),
    ],
  },
  {
    bdid: '0x8140',
    board: 'd93ap',
    cpid: '0x0C',
    deviceSku: 'iPhone17,1',
    marketingName: 'iPhone 16 Pro',
    series: 'iPhone 16 Series / iPhone 16 Pro',
    brandMaps: [
      brand('D93AP', '美国', 'LL/A'),
      brand('D93AP', '日本', 'J/A'),
      brand('D93AP', '中国大陆', 'CH/A'),
      brand('D93AP', '香港', 'ZA/A'),
      brand('D93AP', '其他国家和地区'),
    ],
    colorMaps: [
      col('1', 'Black Titanium'),
      col('4', 'Desert Titanium'),
      col('5', 'Natural Titanium'),
      col('2', 'White Titanium'),
    ],
  },
  {
    bdid: '0x8140',
    board: 'd94ap',
    cpid: '0x0E',
    deviceSku: 'iPhone17,2',
    marketingName: 'iPhone 16 Pro Max',
    series: 'iPhone 16 Series / iPhone 16 Pro Max',
    brandMaps: [
      brand('D94AP', '美国', 'LL/A'),
      brand('D94AP', '日本', 'J/A'),
      brand('D94AP', '中国大陆', 'CH/A'),
      brand('D94AP', '香港', 'ZA/A'),
      brand('D94AP', '其他国家和地区'),
    ],
    colorMaps: [
      col('1', 'Black Titanium'),
      col('2', 'White Titanium'),
      col('4', 'Desert Titanium'),
      col('5', 'Natural Titanium'),
    ],
  },
  {
    bdid: '0x8140',
    board: 'd47ap',
    cpid: '0x08',
    deviceSku: 'iPhone17,3',
    marketingName: 'iPhone 16',
    series: 'iPhone 16 Series / iPhone 16',
    brandMaps: [
      brand('D47AP', '美国', 'LL/A'),
      brand('D47AP', '日本', 'J/A'),
      brand('D47AP', '中国大陆', 'CH/A'),
      brand('D47AP', '香港', 'ZA/A'),
      brand('D47AP', '其他国家和地区'),
    ],
    colorMaps: [
      col('1', 'Black'),
      col('18', 'Teal'),
      col('2', 'White'),
      col('4', 'Pink'),
      col('9', 'Ultramarine'),
    ],
  },
  {
    bdid: '0x8140',
    board: 'd48ap',
    cpid: '0x0A',
    deviceSku: 'iPhone17,4',
    marketingName: 'iPhone 16 Plus',
    series: 'iPhone 16 Series / iPhone 16 Plus',
    brandMaps: [
      brand('D48AP', '美国', 'LL/A'),
      brand('D48AP', '日本', 'J/A'),
      brand('D48AP', '中国大陆', 'CH/A'),
      brand('D48AP', '香港', 'ZA/A'),
      brand('D48AP', '其他国家和地区'),
    ],
    colorMaps: [
      col('1', 'Black'),
      col('18', 'Teal'),
      col('2', 'White'),
      col('4', 'Pink'),
      col('9', 'Ultramarine'),
    ],
  },
  {
    bdid: '0x8140',
    board: 'v59ap',
    cpid: '0x04',
    deviceSku: 'iPhone17,5',
    marketingName: 'iPhone 16e',
    series: 'iPhone 16 Series / iPhone 16e',
    brandMaps: [
      brand('V59AP', '美国', 'LL/A'),
      brand('V59AP', '加拿大, 墨西哥, 部分中东国家'),
      brand('V59AP', '中国大陆', 'CH/A'),
      brand('V59AP', '其他国家和地区'),
    ],
    colorMaps: [col('1', 'Black'), col('2', 'White')],
  },
  {
    bdid: '0x8150',
    board: 'v53ap',
    cpid: '0x0C',
    deviceSku: 'iPhone18,1',
    marketingName: 'iPhone 17 Pro',
    series: 'iPhone 17 Series / iPhone 17 Pro',
    brandMaps: [
      brand('V53AP', '美国', 'LL/A'),
      brand('V53AP', '日本', 'J/A'),
      brand('V53AP', '中国大陆', 'CH/A'),
      brand('V53AP', '其他国家和地区'),
    ],
    colorMaps: [col('2', 'Silver'), col('8', 'Cosmic Orange'), col('9', 'Deep Blue')],
  },
  {
    bdid: '0x8150',
    board: 'v54ap',
    cpid: '0x0E',
    deviceSku: 'iPhone18,2',
    marketingName: 'iPhone 17 Pro Max',
    series: 'iPhone 17 Series / iPhone 17 Pro Max',
    brandMaps: [
      brand('V54AP', '美国', 'LL/A'),
      brand('V54AP', '日本', 'J/A'),
      brand('V54AP', '中国大陆', 'CH/A'),
      brand('V54AP', '其他国家和地区'),
    ],
    colorMaps: [col('2', 'Silver'), col('8', 'Cosmic Orange'), col('9', 'Deep Blue')],
  },
  {
    bdid: '0x8150',
    board: 'v57ap',
    cpid: '0x08',
    deviceSku: 'iPhone18,3',
    marketingName: 'iPhone 17',
    series: 'iPhone 17 Series / iPhone 17',
    brandMaps: [
      brand('V57AP', '美国', 'LL/A'),
      brand('V57AP', '日本', 'J/A'),
      brand('V57AP', '中国大陆', 'CH/A'),
      brand('V57AP', '其他国家和地区'),
    ],
    colorMaps: [
      col('1', 'Black'),
      col('17', 'Lavender Purple'),
      col('18', 'Sage Green'),
      col('2', 'White'),
      col('9', 'Misty Blue'),
    ],
  },
  {
    bdid: '0x8150',
    board: 'd23ap',
    cpid: '0x0A',
    deviceSku: 'iPhone18,4',
    marketingName: 'iPhone Air',
    series: 'iPhone Air Series / iPhone Air',
    brandMaps: [
      brand('D23AP', '美国', 'LL/A'),
      brand('D23AP', '中国大陆', 'CH/A'),
      brand('D23AP', '日本', 'J/A'),
      brand('D23AP', '其他国家和地区'),
    ],
    colorMaps: [
      col('1', 'Space Black'),
      col('2', 'Cloud White'),
      col('3', 'Light Gold', ''),
      col('9', 'Sky Blue'),
    ],
  },
  {
    bdid: '0x8150',
    board: 'v159ap',
    cpid: '0x16',
    deviceSku: 'iPhone18,5',
    marketingName: 'iPhone 17e',
    series: 'iPhone 17 Series / iPhone 17e',
    brandMaps: [
      brand('V159AP', '美国', 'LL/A'),
      brand('V159AP', '日本', 'J/A'),
      brand('V159AP', '中国大陆', 'CH/A'),
      brand('V159AP', '其他国家和地区'),
    ],
    colorMaps: [],
  },
  {
    bdid: '0x8160',
    board: 'v63ap',
    cpid: '0x0A',
    deviceSku: 'iPhone19,2',
    marketingName: 'iPhone 18 Pro',
    series: 'iPhone 18 Series / iPhone 18 Pro',
    brandMaps: [
      brand('V63AP', '美国', 'LL/A'),
      brand('V63AP', '日本', 'J/A'),
      brand('V63AP', '中国大陆', 'CH/A'),
      brand('V63AP', '其他国家和地区'),
    ],
    colorMaps: [],
  },
  {
    bdid: '0x8160',
    board: 'v64ap',
    cpid: '0x0C',
    deviceSku: 'iPhone19,3',
    marketingName: 'iPhone 18 Pro Max (US)',
    series: '',
    brandMaps: [brand('V64AP', '美国', 'LL/A')],
    colorMaps: [],
  },
  {
    bdid: '',
    board: 'v68ap',
    cpid: '',
    deviceSku: 'iPhone19,4',
    marketingName: 'iPhone Duo',
    series: '',
    brandMaps: [
      brand('V68AP', '美国', 'LL/A'),
      brand('V68AP', '日本', 'J/A'),
      brand('V68AP', '中国大陆', 'CH/A'),
      brand('V68AP', '其他国家和地区'),
    ],
    colorMaps: [],
  },
  {
    bdid: '0x8160',
    board: 'v64sap',
    cpid: '0x12',
    deviceSku: 'iPhone19,7',
    marketingName: 'iPhone 18 Pro Max (Global)',
    series: '',
    brandMaps: [
      brand('V64sAP', '日本', 'J/A'),
      brand('V64sAP', '中国大陆', 'CH/A'),
      brand('V64sAP', '其他国家和地区'),
    ],
    colorMaps: [],
  },
  {
    bdid: '0xFE01',
    board: 'vresearch101ap',
    cpid: '0x90',
    deviceSku: 'iPhone99,11',
    marketingName: 'iPhone 99,11',
    series: '',
    brandMaps: [],
    colorMaps: [],
  },
]

function parseSkuOrder(sku: string): [number, number] {
  const match = sku.match(/iPhone(\d+),(\d+)/)
  if (!match) return [0, 0]
  return [Number(match[1]), Number(match[2])]
}

/** Commercial models sorted newest first, with research device (iPhone99,11) at the end */
export const DEVICE_MAPPINGS: DeviceMappingRecord[] = [...RAW_DEVICE_MAPPINGS].sort((a, b) => {
  const [aMaj, aMin] = parseSkuOrder(a.deviceSku)
  const [bMaj, bMin] = parseSkuOrder(b.deviceSku)
  if (aMaj === 99 && bMaj !== 99) return 1
  if (bMaj === 99 && aMaj !== 99) return -1
  if (aMaj !== bMaj) return bMaj - aMaj
  if (aMin !== bMin) return bMin - aMin
  return a.board.localeCompare(b.board)
})

export interface FlatColorMappingRow {
  deviceSku: string
  marketingName: string
  board: string
  colorCode: string
  color: string
  attributeValue: string
}

export const COLOR_MAPPING_ROWS: FlatColorMappingRow[] = DEVICE_MAPPINGS.flatMap((d) =>
  d.colorMaps.map((c) => ({
    deviceSku: d.deviceSku,
    marketingName: d.marketingName,
    board: d.board,
    colorCode: c.colorCode,
    color: c.color,
    attributeValue: c.attributeValue,
  }))
)

export interface FlatBrandMappingRow {
  deviceSku: string
  marketingName: string
  board: string
  hardwareModel: string
  market: string
  regionCode: string
}

export const BRAND_MAPPING_ROWS: FlatBrandMappingRow[] = DEVICE_MAPPINGS.flatMap((d) =>
  d.brandMaps.map((b) => ({
    deviceSku: d.deviceSku,
    marketingName: d.marketingName,
    board: d.board,
    hardwareModel: b.hardwareModel,
    market: b.market,
    regionCode: b.regionCode,
  }))
)

/** Approximate Apple finish swatches for visual clarity in the Color Mapping dictionary */
export const COLOR_SWATCH_HEX: Record<string, string> = {
  Black: '#1D1D1F',
  'Jet Black': '#0A0A0C',
  'Space Gray': '#535150',
  'Space Black': '#2E2C2F',
  Graphite: '#4F4E4C',
  Midnight: '#1F2937',
  'Black Titanium': '#3B3B3D',
  Silver: '#E3E4E6',
  White: '#F5F5F7',
  'Cloud White': '#F2F4F7',
  Starlight: '#F3EEE6',
  'White Titanium': '#EBEAE6',
  'Natural Titanium': '#BCB7AE',
  'Desert Titanium': '#C5A98E',
  Gold: '#E8D5B7',
  'Light Gold': '#EDE0C8',
  'Rose Gold': '#E6C2B5',
  Red: '#D92C2C',
  Pink: '#F5C6D0',
  Coral: '#F8715D',
  'Cosmic Orange': '#D96B27',
  Yellow: '#F7E072',
  Green: '#A7D3A6',
  'Sage Green': '#9CAF9C',
  'Midnight Green': '#4E5851',
  'Alpine Green': '#4A5D4E',
  Teal: '#7BB0AE',
  Blue: '#4A7FB5',
  'Pacific Blue': '#2E5B74',
  'Sierra Blue': '#9BB5CE',
  'Blue Titanium': '#3D4859',
  'Deep Blue': '#223656',
  'Misty Blue': '#A6BDD0',
  'Sky Blue': '#B8D4E8',
  Ultramarine: '#5A6FE6',
  Purple: '#C9B9E5',
  'Deep Purple': '#594F63',
  'Lavender Purple': '#C8B8DB',
}

export interface UniqueColorSummary {
  color: string
  attributeValue: string
  deviceCount: number
  swatch: string
}

export const UNIQUE_COLORS: UniqueColorSummary[] = (() => {
  const map = new Map<string, { attributeValue: string; devices: Set<string> }>()
  for (const row of COLOR_MAPPING_ROWS) {
    const existing = map.get(row.color)
    if (existing) {
      if (!existing.attributeValue && row.attributeValue) {
        existing.attributeValue = row.attributeValue
      }
      existing.devices.add(row.deviceSku)
    } else {
      map.set(row.color, {
        attributeValue: row.attributeValue,
        devices: new Set([row.deviceSku]),
      })
    }
  }
  return Array.from(map.entries())
    .map(([color, info]) => ({
      color,
      attributeValue: info.attributeValue,
      deviceCount: info.devices.size,
      swatch: COLOR_SWATCH_HEX[color] || '#86868B',
    }))
    .sort((a, b) => b.deviceCount - a.deviceCount || a.color.localeCompare(b.color))
})()

export interface RegionCodeSummary {
  regionCode: string
  market: string
  deviceCount: number
}

export const REGION_CODE_SUMMARIES: RegionCodeSummary[] = (() => {
  const map = new Map<string, { market: string; devices: Set<string> }>()
  for (const row of BRAND_MAPPING_ROWS) {
    if (!row.regionCode) continue
    const existing = map.get(row.regionCode)
    if (existing) {
      existing.devices.add(row.deviceSku)
    } else {
      map.set(row.regionCode, {
        market: row.market,
        devices: new Set([row.deviceSku]),
      })
    }
  }
  return Array.from(map.entries())
    .map(([regionCode, info]) => ({
      regionCode,
      market: info.market,
      deviceCount: info.devices.size,
    }))
    .sort((a, b) => b.deviceCount - a.deviceCount)
})()
