/**
 * Apple Supplier Footprint Dataset — FY2022 vs. FY2023
 * Source: Apple Inc. Official Supplier Lists (98% of direct spend worldwide)
 *   - FY2022: Apple-Supplier-List_2022.pdf (pages 2–24, © 2023 Apple Inc.)
 *   - FY2023: Apple-Supplier-List_2023.pdf (pages 2–26, © 2024 Apple Inc.)
 *
 * Offline-first global module: attaches to window.APPLE_SUPPLIER_DATA in browsers
 * and exports via module.exports in Node.js verification scripts.
 */
(function (root) {
  const APPLE_SUPPLIER_DATA = {
    meta: {
      title: "Apple Global Supply Chain Realignment — FY2022 vs. FY2023",
      source2022: "Apple Supplier List (Fiscal Year 2022, 98% of direct spend, 25 pages)",
      source2023: "Apple Supplier List (Fiscal Year 2023, 98% of direct spend, 27 pages)",
      focusMarkets: ["China mainland", "Vietnam", "India"],
      keyMarkets: [
        "China mainland",
        "South Korea",
        "Taiwan",
        "Vietnam",
        "Thailand",
        "United States",
        "India",
        "Japan"
      ],
      regionalBlocs: {
        "China mainland": "Greater China",
        "Taiwan": "Greater China",
        "Vietnam": "Southeast Asia (ASEAN)",
        "Thailand": "Southeast Asia (ASEAN)",
        "Singapore": "Southeast Asia (ASEAN)",
        "Malaysia": "Southeast Asia (ASEAN)",
        "Philippines": "Southeast Asia (ASEAN)",
        "Indonesia": "Southeast Asia (ASEAN)",
        "Cambodia": "Southeast Asia (ASEAN)",
        "Japan": "Northeast Asia",
        "South Korea": "Northeast Asia",
        "India": "South Asia (India)",
        "United States": "North America",
        "Mexico": "North America",
        "Costa Rica": "North America",
        "Germany": "Europe & EMEA",
        "Austria": "Europe & EMEA",
        "Belgium": "Europe & EMEA",
        "Czech Republic": "Europe & EMEA",
        "France": "Europe & EMEA",
        "Ireland": "Europe & EMEA",
        "Israel": "Europe & EMEA",
        "Italy": "Europe & EMEA",
        "Malta": "Europe & EMEA",
        "Morocco": "Europe & EMEA",
        "Netherlands": "Europe & EMEA",
        "Poland": "Europe & EMEA",
        "Portugal": "Europe & EMEA",
        "United Kingdom": "Europe & EMEA"
      },
      notes: [
        "Top 5 Movers tie-break: Three countries tied at |±6| net supplier change — Thailand (+6, +33.3%), China mainland (+6, +4.0%), and United States (−6, −18.8%). The dashboard defaults to tie-breaking by % impact (Thailand & U.S.) and provides a toggle to switch to market scale (China mainland & U.S.).",
        "Country normalization: Solvay S.A. (FY2023, p. 21) lists 'Jiangsu China' instead of 'China mainland'. Normalized to 'China mainland'.",
        "Case-insensitive supplier matching: 'QUALCOMM Incorporated' (FY2022, p. 16) and 'Qualcomm Incorporated' (FY2023, p. 18) are matched as one continuing supplier and displayed as 'Qualcomm Incorporated'.",
        "Typo normalization: Infineon Technologies AG (FY2023, p. 9) lists 'Biejing'. Normalized to 'Beijing'.",
        "City vs. province granularity: In FY2023, Intel Corporation (p. 10) lists 'Chengdu' and Murata Manufacturing (p. 14) lists 'Chengdu, Guangdong, Jiangsu' separately from 'Sichuan'. 'Chengdu' is preserved verbatim to maintain source fidelity.",
        "Geographic reclassification (Hebei → Tianjin): Four continuing suppliers (Jabil, Rohm, Samsung Electro-Mechanics, Samsung SDI) shifted from 'Hebei' in FY2022 to 'Tianjin' in FY2023 (alongside Qualcomm adding Tianjin), driving Hebei 7→2 and Tianjin 0→5. Treat this primarily as an Apple location-reporting correction rather than factory relocation.",
        "Corporate spin-offs / distinct legal names: 'LG Chem Limited' (FY2022) vs. 'LG Energy Solution' (FY2023) and 'Nanya Technology Corporation' (FY2022) vs. 'Nan Ya PCB Corporation' (FY2023) are kept as separate entities matching Apple's official PDF rows; readers should treat LG Energy Solution as the battery spin-off of LG Chem.",
        "Scope disclaimer: Per Apple's footnote, lists reflect suppliers as of the end of each fiscal year and may include sites that support manufacturing operations alongside direct manufacturing facilities. Supplier counts measure breadth of presence, not dollar spend, unit volume, or factory capacity."
      ]
    },

    fy2022: [
      {
        name: "3M",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu", "Shanghai"],
          "Japan": ["Miyazaki", "Yamagata"],
          "Singapore": ["Singapore"],
          "South Korea": ["Gyeonggi-Do", "Jeollanam-Do"],
          "United States": ["Alabama", "Indiana", "Iowa", "Minnesota", "Ohio", "South Carolina", "Wisconsin"]
        }
      },
      {
        name: "AAC Acoustic Technologies Holdings Incorporated",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu"]
        }
      },
      {
        name: "Advanced Semiconductor Engineering Technology Holding Co., Ltd.",
        locations: {
          "China mainland": ["Jiangsu", "Shanghai"],
          "Japan": ["Yamagata"],
          "Taiwan": ["Taiwan"],
          "Vietnam": ["Hai Phong"]
        }
      },
      {
        name: "AGC Incorporated",
        locations: {
          "Belgium": ["Antwerp"],
          "China mainland": ["Guangdong", "Jiangsu"],
          "Japan": ["Chiba", "Fukushima", "Hyogo", "Shizuoka"],
          "Thailand": ["Lamphun"]
        }
      },
      {
        name: "AKM Meadville Electronics (Xiamen) Company Limited",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu", "Shanghai"]
        }
      },
      {
        name: "Alpha and Omega Semiconductor Limited",
        locations: {
          "China mainland": ["Chongqing", "Shanghai"],
          "United States": ["Oregon"]
        }
      },
      {
        name: "Alps Alpine Company Limited",
        locations: {
          "China mainland": ["Jiangsu", "Zhejiang"],
          "Japan": ["Fukushima", "Miyagi", "Niigata"],
          "Malaysia": ["Negeri Sembilan"]
        }
      },
      {
        name: "Amkor Technology Incorporated",
        locations: {
          "China mainland": ["Shanghai"],
          "Japan": ["Fukui", "Hokkaido"],
          "Philippines": ["Laguna"],
          "South Korea": ["Gyeonggi-Do"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Amphenol Corporation",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu", "Shanghai", "Zhejiang"],
          "United States": ["Pennsylvania"]
        }
      },
      {
        name: "ams-OSRAM AG",
        locations: {
          "Austria": ["Styria"],
          "China mainland": ["Jiangsu"],
          "Germany": ["Bavaria"],
          "Malaysia": ["Penang"],
          "Philippines": ["Laguna"],
          "Singapore": ["Singapore"],
          "Taiwan": ["Taiwan"],
          "United States": ["Texas"]
        }
      },
      {
        name: "Analog Devices Incorporated",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu"],
          "Ireland": ["Munster"],
          "Japan": ["Mie", "Yamagata"],
          "Philippines": ["Batangas", "Cavite"],
          "Singapore": ["Singapore"],
          "Taiwan": ["Taiwan"],
          "Thailand": ["Bangkok", "Chachoengsao"],
          "United States": ["California", "Oregon", "Texas", "Washington"]
        }
      },
      {
        name: "AT & S Austria Technologie & Systemtechnik AG",
        locations: {
          "China mainland": ["Chongqing", "Shanghai"]
        }
      },
      {
        name: "Baotou Inst Magnetic New Materials Co., Ltd.",
        locations: {
          "China mainland": ["Inner Mongolia Autonomous Region (IMAR)"]
        }
      },
      {
        name: "Beijing Zhong Ke San Huan High-Tech Co., Ltd.",
        locations: {
          "China mainland": ["Zhejiang"]
        }
      },
      {
        name: "Bichamp Cutting Technology (Hunan) Co., Ltd",
        locations: {
          "China mainland": ["Guangdong"]
        }
      },
      {
        name: "Biel Crystal Manufactory Limited",
        locations: {
          "Vietnam": ["Bac Ninh"]
        }
      },
      {
        name: "BOE Technology Group Company Limited",
        locations: {
          "China mainland": ["Anhui", "Chongqing", "Sichuan"]
        }
      },
      {
        name: "Boyd Corporation",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu"]
        }
      },
      {
        name: "Broadcom Limited",
        locations: {
          "Singapore": ["Singapore"],
          "Taiwan": ["Taiwan"],
          "United States": ["Colorado", "Pennsylvania"]
        }
      },
      {
        name: "Bumchun Precision Company Limited",
        locations: {
          "South Korea": ["Gyeonggi-Do"]
        }
      },
      {
        name: "BYD Company Limited",
        locations: {
          "China mainland": ["Guangdong", "Shanghai"],
          "Vietnam": ["Phu Tho"]
        }
      },
      {
        name: "Career Technology (Mfg.) Company Limited",
        locations: {
          "China mainland": ["Jiangsu"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Catcher Technology Company Limited",
        locations: {
          "China mainland": ["Jiangsu"]
        }
      },
      {
        name: "Cathay Tat Ming (HK) Company Limited",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu"]
        }
      },
      {
        name: "Cheng Uei Precision Industry Company Limited (Foxlink)",
        locations: {
          "China mainland": ["Anhui", "Guangdong", "Jiangsu"],
          "India": ["Andhra Pradesh"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Chengdu Homin Technology Company Limited",
        locations: {
          "China mainland": ["Sichuan"]
        }
      },
      {
        name: "China Circuit Technology (Shantou) Corporation",
        locations: {
          "China mainland": ["Guangdong"]
        }
      },
      {
        name: "Cirrus Logic Incorporated",
        locations: {
          "Germany": ["Saxony"],
          "Singapore": ["Singapore"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "CN Innovations Holdings Limited",
        locations: {
          "China mainland": ["Guangdong", "Hubei"]
        }
      },
      {
        name: "Coherent Corporation",
        locations: {
          "United States": ["California", "Illinois", "New Jersey", "Pennsylvania", "Texas"]
        }
      },
      {
        name: "Compal Electronics Incorporated",
        locations: {
          "China mainland": ["Chongqing", "Jiangsu"],
          "Thailand": ["Phetchaburi"],
          "Vietnam": ["Vinh Phuc"]
        }
      },
      {
        name: "Compeq Manufacturing Company Limited",
        locations: {
          "China mainland": ["Chongqing", "Guangdong", "Jiangsu"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Corning Incorporated",
        locations: {
          "China mainland": ["Fujian", "Jiangsu", "Zhejiang"],
          "South Korea": ["Chungcheongnam-Do"],
          "Taiwan": ["Taiwan"],
          "United States": ["Kentucky", "New York"]
        }
      },
      {
        name: "Cosmosupplylab Limited",
        locations: {
          "China mainland": ["Guangdong"],
          "Thailand": ["Chon Buri"]
        }
      },
      {
        name: "Cowell E Holdings Incorporated",
        locations: {
          "China mainland": ["Guangdong"]
        }
      },
      {
        name: "Crystal-Optech Co., Ltd.",
        locations: {
          "China mainland": ["Zhejiang"]
        }
      },
      {
        name: "CymMetrik Enterprise Company Limited",
        locations: {
          "China mainland": ["Guangdong", "Henan", "Jiangsu"],
          "Vietnam": ["Bac Ninh"]
        }
      },
      {
        name: "Delta Electronics Incorporated",
        locations: {
          "China mainland": ["Hunan", "Jiangsu"],
          "Taiwan": ["Taiwan"],
          "Thailand": ["Chachoengsao"]
        }
      },
      {
        name: "Derkwoo Electronics Company Limited",
        locations: {
          "South Korea": ["Gyeongsangbuk-Do"]
        }
      },
      {
        name: "Dexerials Corporation",
        locations: {
          "Japan": ["Tochigi"]
        }
      },
      {
        name: "Diodes Incorporated",
        locations: {
          "China mainland": ["Anhui", "Jiangsu", "Jilin", "Shanghai", "Sichuan"],
          "Germany": ["Thuringia"],
          "Japan": ["Okayama"],
          "Singapore": ["Singapore"],
          "South Korea": ["Chungcheongbuk-Do", "Gyeonggi-Do", "Gyeongsangbuk-Do"],
          "Taiwan": ["Taiwan"],
          "United Kingdom": ["England"],
          "United States": ["California", "Missouri"]
        }
      },
      {
        name: "Dynapack International Technology Corporation",
        locations: {
          "China mainland": ["Jiangsu"]
        }
      },
      {
        name: "Flex Limited",
        locations: {
          "China mainland": ["Guangdong"],
          "India": ["Tamil Nadu"],
          "United States": ["California", "Texas"]
        }
      },
      {
        name: "Flexium Interconnect Incorporated",
        locations: {
          "China mainland": ["Jiangsu"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Fujian Nanping Aluminium Company Limited",
        locations: {
          "China mainland": ["Sichuan"]
        }
      },
      {
        name: "Fujikura Limited",
        locations: {
          "China mainland": ["Guangdong", "Shanghai"],
          "Japan": ["Tochigi", "Yamanashi"],
          "Thailand": ["Bangkok", "Lamphun", "Pathum Thani", "Prachin Buri", "Phra Nakhon Si Ayutthaya"]
        }
      },
      {
        name: "General Interface Solution Limited",
        locations: {
          "China mainland": ["Guangdong", "Sichuan"]
        }
      },
      {
        name: "Genius Electronic Optical Company Limited",
        locations: {
          "China mainland": ["Fujian"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "GigaDevice Semiconductor Incorporated",
        locations: {
          "China mainland": ["Beijing"]
        }
      },
      {
        name: "Global Lighting Technologies",
        locations: {
          "China mainland": ["Shanghai"]
        }
      },
      {
        name: "GoerTek Incorporated",
        locations: {
          "China mainland": ["Guangdong", "Shandong"],
          "Vietnam": ["Bac Ninh"]
        }
      },
      {
        name: "Hama Naka Shoukin Industry Company Limited",
        locations: {
          "China mainland": ["Jiangsu"]
        }
      },
      {
        name: "Henkel AG & Company, KGaA",
        locations: {
          "China mainland": ["Guangdong", "Shandong", "Shanghai"],
          "Germany": ["Baden-Württemberg"],
          "United States": ["New Hampshire", "Ohio", "Puerto Rico"]
        }
      },
      {
        name: "Hi-P International Limited",
        locations: {
          "China mainland": ["Jiangsu", "Shanghai"]
        }
      },
      {
        name: "Hirose Electric Company Limited",
        locations: {
          "Japan": ["Aomori", "Iwate", "Miyagi", "Toyama"],
          "South Korea": ["Gyeonggi-Do"]
        }
      },
      {
        name: "Hitachi Limited",
        locations: {
          "Japan": ["Ibaraki", "Osaka"]
        }
      },
      {
        name: "Hon Hai Precision Industry Company Limited (Foxconn)",
        locations: {
          "China mainland": ["Guangdong", "Henan", "Jiangsu", "Shanxi", "Sichuan", "Zhejiang"],
          "India": ["Tamil Nadu"],
          "United States": ["California"],
          "Vietnam": ["Bac Giang"]
        }
      },
      {
        name: "IDEMIA Group",
        locations: {
          "China mainland": ["Guangdong"],
          "United States": ["California"]
        }
      },
      {
        name: "INB Electronics Limited",
        locations: {
          "Vietnam": ["Phu Tho"]
        }
      },
      {
        name: "Infineon Technologies AG",
        locations: {
          "Austria": ["Carinthia"],
          "China mainland": ["Jiangsu", "Shandong"],
          "Germany": ["Bavaria", "Saxony"],
          "Malaysia": ["Kedah", "Malacca (Melaka)", "Perak"],
          "Philippines": ["Laguna"],
          "Singapore": ["Singapore"],
          "United Kingdom": ["Wales"],
          "United States": ["Texas"]
        }
      },
      {
        name: "Intel Corporation",
        locations: {
          "Ireland": ["Leinster"],
          "Malaysia": ["Kedah", "Penang"],
          "United States": ["Arizona", "Oregon"],
          "Vietnam": ["Ho Chi Minh"]
        }
      },
      {
        name: "J.Pond Industry (Dongguan) Company Limited",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu"]
        }
      },
      {
        name: "Jabil Incorporated",
        locations: {
          "China mainland": ["Guangdong", "Hebei", "Jiangsu", "Sichuan"],
          "India": ["Maharashtra"]
        }
      },
      {
        name: "Japan Aviation Electronics Industry Limited",
        locations: {
          "Japan": ["Aomori", "Tokyo", "Yamagata", "Yamanashi"]
        }
      },
      {
        name: "Japan Display Incorporated",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu"],
          "Japan": ["Chiba"]
        }
      },
      {
        name: "JCET Group Company Limited",
        locations: {
          "China mainland": ["Jiangsu"],
          "Singapore": ["Singapore"],
          "South Korea": ["Gyeonggi-Do"]
        }
      },
      {
        name: "Jiangsu Gian Technology Company Limited",
        locations: {
          "China mainland": ["Jiangsu"]
        }
      },
      {
        name: "Jiangsu Kangrui New Material Technology Co.,Ltd.",
        locations: {
          "China mainland": ["Jiangsu"]
        }
      },
      {
        name: "JX Nippon Mining & Metals Corporation (Eneos Holding)",
        locations: {
          "Japan": ["Kanagawa", "Oita"]
        }
      },
      {
        name: "Kam Kiu Aluminium Products Group Limited",
        locations: {
          "China mainland": ["Guangdong"]
        }
      },
      {
        name: "Keiwa Inc.",
        locations: {
          "China mainland": ["Jiangsu"],
          "Japan": ["Wakayama"]
        }
      },
      {
        name: "Kioxia Holdings Corporation",
        locations: {
          "China mainland": ["Shanghai"],
          "Japan": ["Mie", "Tokyo"],
          "United States": ["California"]
        }
      },
      {
        name: "Knowles Corporation",
        locations: {
          "China mainland": ["Jiangsu"],
          "Malaysia": ["Penang"]
        }
      },
      {
        name: "Kunshan Kersen Science and Technology Company Limited",
        locations: {
          "China mainland": ["Jiangsu"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Kyocera Corporation",
        locations: {
          "China mainland": ["Guangdong"],
          "Japan": ["Kagoshima", "Kyoto", "Miyagi", "Nagano", "Niigata", "Shiga", "Yamagata"]
        }
      },
      {
        name: "Largan Precision Company Limited",
        locations: {
          "China mainland": ["Guangdong"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Lattice Semiconductor Corp.",
        locations: {
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Lens Technology Company Limited",
        locations: {
          "China mainland": ["Guangdong", "Hunan", "Jiangsu"],
          "Vietnam": ["Bac Giang"]
        }
      },
      {
        name: "LG Chem Limited",
        locations: {
          "China mainland": ["Jiangsu"],
          "South Korea": ["Chungcheongbuk-Do"]
        }
      },
      {
        name: "LG Display Company Limited",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu", "Shandong"],
          "South Korea": ["Gyeonggi-Do", "Gyeongsangbuk-Do"],
          "Vietnam": ["Hai Phong"]
        }
      },
      {
        name: "LG Innotek Company Limited",
        locations: {
          "South Korea": ["Gyeonggi-Do", "Gyeongsangbuk-Do"],
          "Vietnam": ["Hai Phong"]
        }
      },
      {
        name: "Lingyi iTech (Guangdong) Company",
        locations: {
          "China mainland": ["Guangdong", "Henan", "Jiangsu", "Sichuan"],
          "India": ["Tamil Nadu"]
        }
      },
      {
        name: "Lite-On Technology Corporation",
        locations: {
          "China mainland": ["Guangdong", "Hebei", "Jiangsu"]
        }
      },
      {
        name: "LOTES Company Limited",
        locations: {
          "China mainland": ["Guangdong"]
        }
      },
      {
        name: "Luen Fung Group",
        locations: {
          "China mainland": ["Guangdong"]
        }
      },
      {
        name: "Lumentum Holdings Incorporated",
        locations: {
          "Taiwan": ["Taiwan"],
          "United States": ["California"]
        }
      },
      {
        name: "Lumileds Holding B.V.",
        locations: {
          "Malaysia": ["Penang"],
          "Singapore": ["Singapore"]
        }
      },
      {
        name: "Luxshare Precision Industry Company Limited",
        locations: {
          "China mainland": ["Anhui", "Guangdong", "Jiangsu", "Jiangxi", "Shanghai", "Zhejiang"],
          "Vietnam": ["Bac Giang"]
        }
      },
      {
        name: "LX Semicon Co., Ltd.",
        locations: {
          "Singapore": ["Singapore"],
          "South Korea": ["Chungcheongbuk-Do", "Chungcheongnam-Do", "Gyeongsangbuk-Do"]
        }
      },
      {
        name: "Marian Incorporated",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu"]
        }
      },
      {
        name: "MicroChip Technology Incorporated",
        locations: {
          "Philippines": ["Laguna"]
        }
      },
      {
        name: "Micron Technology Incorporated",
        locations: {
          "China mainland": ["Shaanxi"],
          "Japan": ["Hiroshima"],
          "Singapore": ["Singapore"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "MinebeaMitsumi Incorporated",
        locations: {
          "Cambodia": ["Phnom Penh"],
          "China mainland": ["Shandong", "Shanghai"],
          "Japan": ["Aomori", "Hokkaido", "Kagawa", "Kanagawa", "Miyazaki", "Tokyo", "Yamagata"],
          "Philippines": ["Cebu"],
          "Thailand": ["Lop Buri", "Phra Nakhon Si Ayutthaya"]
        }
      },
      {
        name: "Molex Incorporated",
        locations: {
          "China mainland": ["Jiangsu", "Liaoning", "Shanghai"],
          "India": ["Karnataka"],
          "Japan": ["Kagoshima", "Shizuoka"],
          "Malaysia": ["Penang"],
          "Mexico": ["Sonora"],
          "Singapore": ["Singapore"],
          "South Korea": ["Gyeonggi-Do"],
          "Vietnam": ["Da Nang", "Hanoi"]
        }
      },
      {
        name: "Murata Manufacturing Company Limited",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu"],
          "Japan": ["Fukui", "Fukushima", "Ishikawa", "Miyagi", "Miyazaki", "Nagano", "Okayama", "Shiga", "Shimane", "Toyama"],
          "Malaysia": ["Perak"],
          "Singapore": ["Singapore"],
          "Taiwan": ["Taiwan"],
          "Thailand": ["Lamphun"],
          "Vietnam": ["Da Nang", "Tien Giang"]
        }
      },
      {
        name: "MYS Group Company Limited",
        locations: {
          "China mainland": ["Chongqing", "Guangdong", "Jiangsu"],
          "Vietnam": ["Ha Nam"]
        }
      },
      {
        name: "Nanofilm Technologies International Private Limited",
        locations: {
          "China mainland": ["Shanghai"],
          "Vietnam": ["Hai Duong"]
        }
      },
      {
        name: "Nanya Technology Corporation",
        locations: {
          "China mainland": ["Jiangsu"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Nichia Corporation",
        locations: {
          "Japan": ["Tokushima"]
        }
      },
      {
        name: "Nidec Corporation",
        locations: {
          "China mainland": ["Guangdong"],
          "Philippines": ["Laguna"],
          "Thailand": ["Phra Nakhon Si Ayutthaya"]
        }
      },
      {
        name: "Nippon Light Metal Holdings Company, Limited",
        locations: {
          "Japan": ["Aichi"]
        }
      },
      {
        name: "Nippon Steel & Sumitomo Metal Corporation",
        locations: {
          "China mainland": ["Jiangsu"],
          "Japan": ["Chiba", "Fukuoka", "Yamaguchi"]
        }
      },
      {
        name: "Nissha Company Limited",
        locations: {
          "Japan": ["Hyogo", "Ishikawa", "Shiga"]
        }
      },
      {
        name: "Nitto Denko Corporation",
        locations: {
          "China mainland": ["Guangdong", "Shanghai"],
          "Japan": ["Aichi", "Hiroshima", "Mie", "Miyagi", "Osaka"],
          "South Korea": ["Gyeonggi-Do"]
        }
      },
      {
        name: "NOK Corporation",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu"],
          "Japan": ["Ibaraki"],
          "Taiwan": ["Taiwan"],
          "Thailand": ["Phra Nakhon Si Ayutthaya"],
          "Vietnam": ["Hung Yen"]
        }
      },
      {
        name: "Novatek Microelectronics Corp.",
        locations: {
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "NXP Semiconductors N.V.",
        locations: {
          "China mainland": ["Jiangsu", "Shanghai"],
          "Japan": ["Okayama"],
          "Netherlands": ["Gelderland"],
          "Singapore": ["Singapore"],
          "Taiwan": ["Taiwan"],
          "Thailand": ["Chachoengsao", "Phra Nakhon Si Ayutthaya"],
          "United States": ["Arizona"]
        }
      },
      {
        name: "ON Semiconductor Corporation",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu", "Shanghai", "Sichuan"],
          "Czech Republic": ["Zlin"],
          "India": ["Tamil Nadu"],
          "Israel": ["Israel"],
          "Japan": ["Chubu", "Fukushima", "Gifu", "Niigata", "Okayama", "Toyama"],
          "Malaysia": ["Negeri Sembilan", "Penang", "Selangor"],
          "Philippines": ["Cebu", "Laguna", "Tarlac"],
          "Singapore": ["Singapore"],
          "South Korea": ["Gyeonggi-Do"],
          "Taiwan": ["Taiwan"],
          "Thailand": ["Bangkok", "Chachoengsao", "Phra Nakhon Si Ayutthaya"],
          "United States": ["Arizona", "Idaho", "Maine", "Oregon", "Pennsylvania", "Texas", "Utah"]
        }
      },
      {
        name: "Panasonic Corporation",
        locations: {
          "China mainland": ["Shandong"],
          "Indonesia": ["Jawa Barat", "West Java"],
          "Japan": ["Fukui", "Hokkaido", "Kyoto", "Mie", "Niigata", "Okayama", "Saga"]
        }
      },
      {
        name: "Parade Technologies Limited",
        locations: {
          "China mainland": ["Sichuan"],
          "Singapore": ["Singapore"],
          "South Korea": ["Gyeonggi-Do", "Jeollabuk-Do"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Pegatron Corporation",
        locations: {
          "China mainland": ["Jiangsu", "Shanghai"],
          "India": ["Tamil Nadu"]
        }
      },
      {
        name: "Phone In Mag-Electronics Company Limited",
        locations: {
          "China mainland": ["Henan", "Jiangsu", "Zhejiang"]
        }
      },
      {
        name: "Pioneer Material Precision Tech Company Limited",
        locations: {
          "China mainland": ["Chongqing", "Guangdong", "Jiangsu"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Platinum Optics Technology Incorporated",
        locations: {
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "POSCO International",
        locations: {
          "China mainland": ["Jiangsu", "Shanghai"],
          "South Korea": ["Gyeonggi-Do"]
        }
      },
      {
        name: "Power Integrations Incorporated",
        locations: {
          "Japan": ["Kagoshima", "Oita", "Yamagata"],
          "Malaysia": ["Perak"],
          "Thailand": ["Phra Nakhon Si Ayutthaya"],
          "United States": ["California"]
        }
      },
      {
        name: "Primax Electronics Limited",
        locations: {
          "China mainland": ["Guangdong"]
        }
      },
      {
        name: "Qorvo Incorporated",
        locations: {
          "China mainland": ["Beijing", "Shandong"],
          "Costa Rica": ["Heredia"],
          "United States": ["North Carolina", "Oregon", "Texas"]
        }
      },
      {
        name: "Quadrant Solutions",
        locations: {
          "China mainland": ["Zhejiang"]
        }
      },
      {
        name: "QUALCOMM Incorporated",
        locations: {
          "Singapore": ["Singapore"],
          "United States": ["California"]
        }
      },
      {
        name: "Quanta Computer Incorporated",
        locations: {
          "China mainland": ["Shanghai"],
          "Thailand": ["Bangkok"]
        }
      },
      {
        name: "R.R. Donnelley and Sons Company",
        locations: {
          "China mainland": ["Guangdong", "Henan", "Jiangsu", "Shanghai", "Sichuan"]
        }
      },
      {
        name: "Radiant Opto-Electronics Corporation",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu"]
        }
      },
      {
        name: "Renesas Electronics Corporation",
        locations: {
          "China mainland": ["Sichuan"],
          "Japan": ["Shiga"],
          "Malaysia": ["Penang"],
          "Taiwan": ["Taiwan"],
          "United States": ["California", "Minnesota"]
        }
      },
      {
        name: "Robert Bosch GmbH",
        locations: {
          "China mainland": ["Jiangsu"],
          "Germany": ["Baden-Württemberg"]
        }
      },
      {
        name: "Rohm Company Limited",
        locations: {
          "China mainland": ["Hebei"],
          "Japan": ["Fukuoka", "Ibaraki", "Kyoto", "Miyazaki", "Okayama"],
          "Malaysia": ["Kelantan"],
          "Philippines": ["Cavite"],
          "Thailand": ["Pathum Thani"]
        }
      },
      {
        name: "SABIC - Saudi Arabian Oil Company",
        locations: {
          "China mainland": ["Guangdong", "Shanghai"],
          "United States": ["Indiana"]
        }
      },
      {
        name: "Samsung Electro-Mechanics Company Limited",
        locations: {
          "China mainland": ["Hebei"],
          "Philippines": ["Laguna"],
          "South Korea": ["Chungcheongnam-Do", "Gyeongsangnam-Do"],
          "Thailand": ["Chachoengsao"]
        }
      },
      {
        name: "Samsung Electronics Company Limited",
        locations: {
          "China mainland": ["Jiangsu", "Shaanxi"],
          "South Korea": ["Chungcheongnam-Do", "Gyeonggi-Do"],
          "United States": ["Texas"],
          "Vietnam": ["Bac Ninh"]
        }
      },
      {
        name: "Samsung SDI Company Limited",
        locations: {
          "China mainland": ["Hebei"],
          "South Korea": ["Chungcheongnam-Do"]
        }
      },
      {
        name: "Seoul Semiconductor Company Limited",
        locations: {
          "South Korea": ["Gyeonggi-Do"],
          "Vietnam": ["Ha Nam"]
        }
      },
      {
        name: "Shandong Innovation Group",
        locations: {
          "China mainland": ["Shandong"]
        }
      },
      {
        name: "Shanghai Industrial Holdings Limited",
        locations: {
          "China mainland": ["Henan", "Jiangsu", "Shandong", "Sichuan"],
          "Vietnam": ["Bac Ninh"]
        }
      },
      {
        name: "Sharp Corporation",
        locations: {
          "China mainland": ["Jiangsu"],
          "Japan": ["Mie"],
          "Vietnam": ["Binh Duong"]
        }
      },
      {
        name: "Shenzhen Deren Electronic Company Limited",
        locations: {
          "China mainland": ["Guangdong"]
        }
      },
      {
        name: "Shenzhen Desay Battery Technology Company Limited",
        locations: {
          "China mainland": ["Guangdong"]
        }
      },
      {
        name: "Shenzhen Everwin Precision Technology Company Limited",
        locations: {
          "China mainland": ["Guangdong"],
          "India": ["Uttar Pradesh"]
        }
      },
      {
        name: "Shenzhen Forceblack Technology Co., Ltd",
        locations: {
          "China mainland": ["Guangdong"]
        }
      },
      {
        name: "Shenzhen Linkconn Electronics Co., Ltd.",
        locations: {
          "China mainland": ["Jiangsu"]
        }
      },
      {
        name: "Shenzhen Sunway Communication Company Limited",
        locations: {
          "China mainland": ["Beijing", "Guangdong", "Jiangsu"]
        }
      },
      {
        name: "Shenzhen YUTO Packaging Technology Company Limited",
        locations: {
          "China mainland": ["Guangdong", "Henan", "Jiangsu", "Shanghai", "Sichuan"],
          "India": ["Karnataka"],
          "Vietnam": ["Bac Ninh"]
        }
      },
      {
        name: "Shin Zu Shing Company Limited",
        locations: {
          "China mainland": ["Jiangsu"]
        }
      },
      {
        name: "Simplo Technology Company Limited",
        locations: {
          "China mainland": ["Jiangsu"]
        }
      },
      {
        name: "SK hynix Incorporated",
        locations: {
          "China mainland": ["Chongqing", "Jiangsu"],
          "South Korea": ["Chungcheongbuk-Do", "Gyeonggi-Do"]
        }
      },
      {
        name: "Skyworks Solutions Incorporated",
        locations: {
          "Japan": ["Osaka"],
          "Malaysia": ["Perak"],
          "Mexico": ["Baja California"],
          "Singapore": ["Singapore"],
          "Taiwan": ["Taiwan"],
          "United States": ["California", "Massachusetts"]
        }
      },
      {
        name: "Solvay S.A.",
        locations: {
          "China mainland": ["Jiangsu"],
          "United States": ["Georgia"]
        }
      },
      {
        name: "Sony Corporation",
        locations: {
          "Japan": ["Aichi", "Kumamoto", "Miyagi", "Nagasaki", "Oita", "Yamagata"],
          "Thailand": ["Pathum Thani"]
        }
      },
      {
        name: "STMicroelectronics N.V.",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu", "Shandong", "Shanghai"],
          "France": ["Auvergne-Rhône-Alpes", "Centre-Val De Loire", "Provence-Alpes-Còte D'Azur"],
          "Italy": ["Lombardy", "Sicily"],
          "Malaysia": ["Johor", "Perak", "Selangor"],
          "Malta": ["Malta"],
          "Morocco": ["Casablanca-Settat"],
          "Philippines": ["Laguna"],
          "Singapore": ["Singapore"],
          "South Korea": ["Gyeonggi-Do"],
          "Taiwan": ["Taiwan"],
          "United States": ["Washington"]
        }
      },
      {
        name: "Stora Enso Oyj",
        locations: {
          "China mainland": ["Guangdong", "Hebei", "Jiangsu"],
          "Poland": ["Lodz"]
        }
      },
      {
        name: "Sumida Corporation",
        locations: {
          "China mainland": ["Guangdong", "Hunan"]
        }
      },
      {
        name: "Sumitomo Chemical Company Limited",
        locations: {
          "China mainland": ["Jiangsu"],
          "Japan": ["Ehime"]
        }
      },
      {
        name: "Sumitomo Electric Industries Limited",
        locations: {
          "China mainland": ["Guangdong"],
          "Japan": ["Ehime", "Shiga"],
          "Philippines": ["Laguna"],
          "Vietnam": ["Hanoi"]
        }
      },
      {
        name: "Sunny Optical Technology Co., Ltd.",
        locations: {
          "China mainland": ["Zhejiang"]
        }
      },
      {
        name: "Sunrex Technology Corporation",
        locations: {
          "China mainland": ["Jiangsu"]
        }
      },
      {
        name: "Sunwoda Electronic Company Limited",
        locations: {
          "China mainland": ["Guangdong", "Zhejiang"],
          "India": ["Uttar Pradesh"]
        }
      },
      {
        name: "Suzhou Anjie Technology Company Limited",
        locations: {
          "China mainland": ["Jiangsu"]
        }
      },
      {
        name: "Suzhou Dongshan Precision Manufacturing Company Limited",
        locations: {
          "China mainland": ["Jiangsu"]
        }
      },
      {
        name: "Suzhou Zhongjiemai Panel Industry Technology Company Limited",
        locations: {
          "China mainland": ["Jiangsu"]
        }
      },
      {
        name: "Synaptics Incorporated",
        locations: {
          "China mainland": ["Beijing", "Shanghai"]
        }
      },
      {
        name: "Taiwan Hodaka Technology Company Limited",
        locations: {
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Taiwan Semiconductor Manufacturing Company Limited",
        locations: {
          "China mainland": ["Shanghai"],
          "Taiwan": ["Taiwan"],
          "United States": ["Washington"]
        }
      },
      {
        name: "Taiwan Surface Mounting Technology Corporation",
        locations: {
          "China mainland": ["Anhui", "Jiangsu"],
          "India": ["Tamil Nadu"]
        }
      },
      {
        name: "Taiyo Yuden Company Limited",
        locations: {
          "China mainland": ["Guangdong"],
          "Japan": ["Fukushima", "Gunma", "Niigata", "Wakayama"],
          "Malaysia": ["Sarawak"],
          "Philippines": ["Cebu"],
          "South Korea": ["Gyeongsangnam-Do"]
        }
      },
      {
        name: "TDK Corporation",
        locations: {
          "China mainland": ["Fujian", "Guangdong", "Liaoning", "Shandong"],
          "Japan": ["Akita", "Iwate", "Nagano", "Yamagata", "Yamanashi"],
          "United States": ["Wisconsin"]
        }
      },
      {
        name: "Texas Instruments Incorporated",
        locations: {
          "China mainland": ["Sichuan"],
          "Germany": ["Bavaria"],
          "Japan": ["Fukushima", "Ibaraki", "Niigata"],
          "Malaysia": ["Malacca (Melaka)", "Selangor"],
          "Philippines": ["Benguet", "Central Luzon", "Pampanga"],
          "Singapore": ["Singapore"],
          "Taiwan": ["Taiwan"],
          "United States": ["Maine", "Texas"]
        }
      },
      {
        name: "The Chemours Company",
        locations: {
          "Netherlands": ["South Holland"],
          "United States": ["New Jersey"]
        }
      },
      {
        name: "Tongda Group Holdings Limited",
        locations: {
          "China mainland": ["Fujian", "Guangdong"]
        }
      },
      {
        name: "Toyoda Gosei Co., Limited",
        locations: {
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "TPK Holding Company Limited",
        locations: {
          "China mainland": ["Fujian"]
        }
      },
      {
        name: "Trinseo S.A.",
        locations: {
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Triotek Technology Incorporated",
        locations: {
          "China mainland": ["Guangdong"]
        }
      },
      {
        name: "Tripod Technology Corporation",
        locations: {
          "China mainland": ["Hubei", "Jiangsu"]
        }
      },
      {
        name: "TXC Corporation",
        locations: {
          "China mainland": ["Zhejiang"],
          "Japan": ["Aomori"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Unimicron Technology Corporation",
        locations: {
          "China mainland": ["Jiangsu"],
          "Japan": ["Hokkaido"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Unisteel Technology Limited (SFS Group)",
        locations: {
          "China mainland": ["Jiangsu", "Shanghai"]
        }
      },
      {
        name: "Unitech Printed Circuit Board Corporation",
        locations: {
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "United Test and Assembly Center Limited",
        locations: {
          "China mainland": ["Guangdong"],
          "Singapore": ["Singapore"],
          "Thailand": ["Bangkok", "Chachoengsao"]
        }
      },
      {
        name: "VARTA Microbattery GmbH",
        locations: {
          "Germany": ["Baden-Württemberg", "Bavaria"]
        }
      },
      {
        name: "Viavi Solutions Incorporated",
        locations: {
          "China mainland": ["Jiangsu"]
        }
      },
      {
        name: "Western Digital Corporation",
        locations: {
          "China mainland": ["Shanghai"],
          "Japan": ["Mie"],
          "Malaysia": ["Penang"]
        }
      },
      {
        name: "Winbond Electronics Corporation",
        locations: {
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Wingtech Technology Co., Ltd.",
        locations: {
          "China mainland": ["Guangdong", "Yunnan", "Zhejiang"]
        }
      },
      {
        name: "Winox Holdings Limited",
        locations: {
          "China mainland": ["Guangdong"]
        }
      },
      {
        name: "Wistron Corporation",
        locations: {
          "China mainland": ["Guangdong"],
          "India": ["Karnataka"]
        }
      },
      {
        name: "Yageo Corporation",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu", "Shanghai", "Sichuan"],
          "Indonesia": ["Riau Islands"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Young Poong Corporation",
        locations: {
          "South Korea": ["Gyeonggi-Do"],
          "Vietnam": ["Vinh Phuc"]
        }
      },
      {
        name: "Zhen Ding Technology Holding Limited",
        locations: {
          "China mainland": ["Guangdong", "Hebei", "Jiangsu"],
          "India": ["Tamil Nadu"]
        }
      },
      {
        name: "Zhuhai CosMX Battery Co., Ltd.",
        locations: {
          "China mainland": ["Chongqing", "Guangdong"]
        }
      }
    ],

    fy2023: [
      {
        name: "3M",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu", "Shanghai"],
          "Japan": ["Yamagata"],
          "Singapore": ["Singapore"],
          "South Korea": ["Gyeonggi-Do", "Jeollanam-Do"],
          "United States": ["Alabama", "Indiana", "Iowa", "Minnesota", "South Carolina", "Wisconsin"]
        }
      },
      {
        name: "AAC Acoustic Technologies Holdings Incorporated",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu"],
          "Vietnam": ["Vinh Phuc"]
        }
      },
      {
        name: "Advanced Semiconductor Engineering Technology Holding Co., Ltd.",
        locations: {
          "China mainland": ["Jiangsu", "Shanghai"],
          "Japan": ["Yamagata"],
          "Taiwan": ["Taiwan"],
          "Vietnam": ["Hai Phong"]
        }
      },
      {
        name: "AGC Incorporated",
        locations: {
          "Belgium": ["Antwerp"],
          "China mainland": ["Guangdong"],
          "Japan": ["Chiba", "Fukushima", "Hyogo"],
          "Thailand": ["Lamphun"]
        }
      },
      {
        name: "AKM Meadville Electronics (Xiamen) Company Limited",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu", "Shanghai"]
        }
      },
      {
        name: "Alpha and Omega Semiconductor Limited",
        locations: {
          "China mainland": ["Chongqing", "Shanghai"],
          "United States": ["Oregon"]
        }
      },
      {
        name: "Alps Alpine Company Limited",
        locations: {
          "China mainland": ["Jiangsu", "Zhejiang"],
          "Japan": ["Fukushima", "Miyagi", "Niigata"],
          "Malaysia": ["Negeri Sembilan"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Amkor Technology Incorporated",
        locations: {
          "China mainland": ["Shanghai"],
          "Philippines": ["Laguna", "Metro Manila"],
          "South Korea": ["Gwangju", "Incheon"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Amphenol Corporation",
        locations: {
          "China mainland": ["Jiangsu", "Shanghai", "Zhejiang"],
          "Thailand": ["Ayutthaya"]
        }
      },
      {
        name: "ams-OSRAM AG",
        locations: {
          "Austria": ["Styria"],
          "China mainland": ["Shanghai"],
          "Malaysia": ["Penang"],
          "Philippines": ["Laguna"],
          "Singapore": ["Singapore"],
          "South Korea": ["Gwangju"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Analog Devices Incorporated",
        locations: {
          "China mainland": ["Jiangsu"],
          "Japan": ["Mie", "Yamagata"],
          "Philippines": ["Batangas", "Cavite"],
          "Singapore": ["Singapore"],
          "Taiwan": ["Taiwan"],
          "Thailand": ["Bangkok", "Chachoengsao"],
          "United States": ["Oregon", "Texas", "Washington"]
        }
      },
      {
        name: "AT & S Austria Technologie & Systemtechnik AG",
        locations: {
          "China mainland": ["Chongqing", "Shanghai"]
        }
      },
      {
        name: "Baoji Titanium Industry Co., Ltd.",
        locations: {
          "China mainland": ["Shaanxi"]
        }
      },
      {
        name: "Baotou Inst Magnetic New Materials Co., Ltd.",
        locations: {
          "China mainland": ["Inner Mongolia Autonomous Region (IMAR)"],
          "Vietnam": ["Phu Tho"]
        }
      },
      {
        name: "Beijing Zhong Ke San Huan High-Tech Co., Ltd.",
        locations: {
          "China mainland": ["Guangdong", "Zhejiang"]
        }
      },
      {
        name: "Bichamp Cutting Technology (Hunan) Co., Ltd",
        locations: {
          "China mainland": ["Guangdong"]
        }
      },
      {
        name: "Biel Crystal Manufactory Limited",
        locations: {
          "China mainland": ["Guangdong"],
          "Vietnam": ["Bac Ninh", "Hai Duong"]
        }
      },
      {
        name: "BOE Technology Group Company Limited",
        locations: {
          "China mainland": ["Anhui", "Chongqing", "Sichuan"]
        }
      },
      {
        name: "Boyd Corporation",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu"]
        }
      },
      {
        name: "Broadcom Limited",
        locations: {
          "China mainland": ["Jiangsu", "Shanghai"],
          "France": ["Centre-Val De Loire"],
          "Israel": ["Israel"],
          "Malaysia": ["Penang", "Pulau Pinang"],
          "Singapore": ["Singapore"],
          "South Korea": ["Gwangju", "Gyeonggi-Do", "Gyeongsangbuk-Do"],
          "Taiwan": ["Taiwan"],
          "United States": ["California", "Colorado", "New York", "Washington"]
        }
      },
      {
        name: "Bumchun Precision Company Limited",
        locations: {
          "South Korea": ["Gyeonggi-Do"]
        }
      },
      {
        name: "BYD Company Limited",
        locations: {
          "China mainland": ["Guangdong", "Shanghai"],
          "Vietnam": ["Phu Tho"]
        }
      },
      {
        name: "Career Technology (Mfg.) Company Limited",
        locations: {
          "China mainland": ["Jiangsu"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Catcher Technology Company Limited",
        locations: {
          "China mainland": ["Jiangsu"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Cathay Tat Ming (HK) Company Limited",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu"]
        }
      },
      {
        name: "Cheng Uei Precision Industry Company Limited (Foxlink)",
        locations: {
          "China mainland": ["Anhui", "Guangdong", "Jiangsu"],
          "India": ["Andhra Pradesh"],
          "Vietnam": ["Ho Chi Minh"]
        }
      },
      {
        name: "Chengdu Homin Technology Company Limited",
        locations: {
          "China mainland": ["Sichuan"]
        }
      },
      {
        name: "China Circuit Technology (Shantou) Corporation",
        locations: {
          "China mainland": ["Guangdong"]
        }
      },
      {
        name: "Cirrus Logic Incorporated",
        locations: {
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "CN Innovations Holdings Limited",
        locations: {
          "China mainland": ["Guangdong", "Hubei"]
        }
      },
      {
        name: "Coherent Corporation",
        locations: {
          "United States": ["California", "Illinois", "New Jersey", "Pennsylvania", "Texas"]
        }
      },
      {
        name: "Compal Electronics Incorporated",
        locations: {
          "China mainland": ["Chongqing", "Jiangsu"],
          "Thailand": ["Phetchaburi"],
          "Vietnam": ["Vinh Phuc"]
        }
      },
      {
        name: "Compeq Manufacturing Company Limited",
        locations: {
          "China mainland": ["Chongqing", "Guangdong", "Jiangsu"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Corning Incorporated",
        locations: {
          "China mainland": ["Fujian", "Zhejiang"],
          "South Korea": ["Chungcheongnam-Do"],
          "Taiwan": ["Taiwan"],
          "United States": ["Kentucky"]
        }
      },
      {
        name: "Cosmosupplylab Limited",
        locations: {
          "China mainland": ["Guangdong"],
          "Thailand": ["Chon Buri"],
          "United States": ["Maine"]
        }
      },
      {
        name: "Cowell E Holdings Incorporated",
        locations: {
          "China mainland": ["Guangdong"]
        }
      },
      {
        name: "Crystal-Optech Co., Ltd.",
        locations: {
          "China mainland": ["Zhejiang"]
        }
      },
      {
        name: "CymMetrik Enterprise Company Limited",
        locations: {
          "China mainland": ["Guangdong", "Henan", "Jiangsu"],
          "Vietnam": ["Bac Ninh"]
        }
      },
      {
        name: "Delta Electronics Incorporated",
        locations: {
          "China mainland": ["Anhui", "Hunan", "Jiangsu"],
          "Taiwan": ["Taiwan"],
          "Thailand": ["Chachoengsao"]
        }
      },
      {
        name: "Derkwoo Electronics Company Limited",
        locations: {
          "South Korea": ["Gyeongsangbuk-Do"]
        }
      },
      {
        name: "Dexerials Corporation",
        locations: {
          "Japan": ["Tochigi"]
        }
      },
      {
        name: "Diodes Incorporated",
        locations: {
          "China mainland": ["Anhui", "Jiangsu", "Jilin", "Shanghai", "Sichuan"],
          "Germany": ["Thuringia"],
          "Japan": ["Okayama"],
          "Singapore": ["Singapore"],
          "South Korea": ["Chungcheongbuk-Do", "Gyeonggi-Do", "Gyeongsangbuk-Do", "Seoul"],
          "Taiwan": ["Taiwan"],
          "United Kingdom": ["England"],
          "United States": ["California", "Missouri"]
        }
      },
      {
        name: "Dynapack International Technology Corporation",
        locations: {
          "China mainland": ["Jiangsu"]
        }
      },
      {
        name: "Flex Limited",
        locations: {
          "China mainland": ["Guangdong"],
          "India": ["Tamil Nadu"],
          "United States": ["Texas"]
        }
      },
      {
        name: "Flexium Interconnect Incorporated",
        locations: {
          "China mainland": ["Jiangsu"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Fujian Nanping Aluminium Company Limited",
        locations: {
          "China mainland": ["Sichuan"]
        }
      },
      {
        name: "Fujikura Limited",
        locations: {
          "China mainland": ["Shanghai"],
          "Japan": ["Niigata", "Tochigi"],
          "Thailand": ["Bangkok", "Lamphun", "Pathum Thani", "Prachin Buri"]
        }
      },
      {
        name: "General Interface Solution Limited",
        locations: {
          "China mainland": ["Guangdong", "Sichuan"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Genius Electronic Optical Company Limited",
        locations: {
          "China mainland": ["Fujian"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "GigaDevice Semiconductor Incorporated",
        locations: {
          "China mainland": ["Beijing"]
        }
      },
      {
        name: "Global Lighting Technologies",
        locations: {
          "China mainland": ["Shanghai"]
        }
      },
      {
        name: "GoerTek Incorporated",
        locations: {
          "China mainland": ["Guangdong", "Shandong"],
          "Vietnam": ["Bac Ninh"]
        }
      },
      {
        name: "Golden Arrow Printing Company Limited",
        locations: {
          "China mainland": ["Jiangsu"],
          "Vietnam": ["Ha Nam"]
        }
      },
      {
        name: "Hama Naka Shoukin Industry Company Limited",
        locations: {
          "China mainland": ["Jiangsu"]
        }
      },
      {
        name: "Henkel AG & Company, KGaA",
        locations: {
          "China mainland": ["Guangdong", "Shandong", "Shanghai"],
          "South Korea": ["Incheon"],
          "United States": ["New Hampshire", "Puerto Rico"]
        }
      },
      {
        name: "Hi-P International Limited",
        locations: {
          "China mainland": ["Jiangsu", "Shanghai"],
          "Vietnam": ["Bac Ninh"]
        }
      },
      {
        name: "Hirose Electric Company Limited",
        locations: {
          "Japan": ["Aomori", "Iwate", "Miyagi", "Toyama"],
          "South Korea": ["Gyeonggi-Do"]
        }
      },
      {
        name: "Hon Hai Precision Industry Company Limited (Foxconn)",
        locations: {
          "China mainland": ["Guangdong", "Henan", "Jiangsu", "Jiangxi", "Shanxi", "Sichuan", "Zhejiang"],
          "India": ["Tamil Nadu"],
          "Vietnam": ["Bac Giang"]
        }
      },
      {
        name: "IDEMIA Group",
        locations: {
          "China mainland": ["Guangdong"],
          "United States": ["California"]
        }
      },
      {
        name: "INB Electronics Limited",
        locations: {
          "China mainland": ["Guangdong"],
          "Vietnam": ["Phu Tho"]
        }
      },
      {
        name: "Infineon Technologies AG",
        locations: {
          "Austria": ["Carinthia"],
          "China mainland": ["Beijing", "Jiangsu", "Shaanxi", "Shandong", "Shanghai"],
          "Germany": ["Bavaria", "Saxony"],
          "Israel": ["Israel"],
          "Malaysia": ["Kedah", "Malacca (Melaka)", "Perak"],
          "Philippines": ["Cavite", "Laguna"],
          "Singapore": ["Singapore"],
          "South Korea": ["Gyeonggi-Do"],
          "Taiwan": ["Taiwan"],
          "Thailand": ["Bangkok", "Nonthaburi"],
          "United Kingdom": ["England"],
          "United States": ["Minnesota", "Texas"]
        }
      },
      {
        name: "Intel Corporation",
        locations: {
          "China mainland": ["Chengdu"],
          "Ireland": ["Leinster", "Lexilip"],
          "Malaysia": ["Kedah", "Kulim", "Penang"],
          "Portugal": ["Portugal"],
          "Singapore": ["Singapore"],
          "Taiwan": ["Taiwan"],
          "United States": ["Oregon"],
          "Vietnam": ["Ho Chi Minh"]
        }
      },
      {
        name: "Interplex Holdings Pte. Ltd.",
        locations: {
          "China mainland": ["Zhejiang"],
          "India": ["Karnataka"]
        }
      },
      {
        name: "J.Pond Industry (Dongguan) Company Limited",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu"]
        }
      },
      {
        name: "Jabil Incorporated",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu", "Sichuan", "Tianjin"],
          "India": ["Maharashtra"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Japan Aviation Electronics Industry Limited",
        locations: {
          "Japan": ["Aomori", "Tokyo", "Yamagata"]
        }
      },
      {
        name: "Japan Display Incorporated",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu"],
          "Japan": ["Chiba"]
        }
      },
      {
        name: "JCET Group Company Limited",
        locations: {
          "China mainland": ["Jiangsu"],
          "Singapore": ["Singapore"],
          "South Korea": ["Incheon"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Jiangsu Kangrui New Material Technology Co.,Ltd.",
        locations: {
          "China mainland": ["Jiangsu"]
        }
      },
      {
        name: "Jiuquan Iron & Steel (Group) Co., Ltd.",
        locations: {
          "China mainland": ["Gansu"]
        }
      },
      {
        name: "Jones Tech PLC",
        locations: {
          "China mainland": ["Jiangsu"],
          "Thailand": ["Rayong"]
        }
      },
      {
        name: "JX Nippon Mining & Metals Corporation (Eneos Holding)",
        locations: {
          "Japan": ["Kanagawa"]
        }
      },
      {
        name: "Kam Kiu Aluminium Products Group Limited",
        locations: {
          "China mainland": ["Guangdong"]
        }
      },
      {
        name: "Keiwa Inc.",
        locations: {
          "China mainland": ["Jiangsu"],
          "Japan": ["Wakayama"]
        }
      },
      {
        name: "Kioxia Holdings Corporation",
        locations: {
          "China mainland": ["Shanghai"],
          "Japan": ["Mie"]
        }
      },
      {
        name: "Knowles Corporation",
        locations: {
          "China mainland": ["Jiangsu"],
          "Malaysia": ["Penang"]
        }
      },
      {
        name: "Kunshan Kersen Science and Technology Company Limited",
        locations: {
          "China mainland": ["Jiangsu"]
        }
      },
      {
        name: "Kyocera Corporation",
        locations: {
          "China mainland": ["Guangdong"],
          "Japan": ["Kagoshima", "Kyoto", "Miyagi", "Nagano", "Niigata", "Shiga", "Yamagata"]
        }
      },
      {
        name: "Largan Precision Company Limited",
        locations: {
          "China mainland": ["Guangdong"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Lens Technology Company Limited",
        locations: {
          "China mainland": ["Guangdong", "Hunan", "Jiangsu"],
          "Vietnam": ["Bac Giang"]
        }
      },
      {
        name: "LG Energy Solution",
        locations: {
          "China mainland": ["Jiangsu"],
          "South Korea": ["Chungcheongbuk-Do"]
        }
      },
      {
        name: "LG Display Company Limited",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu", "Shandong"],
          "South Korea": ["Gyeonggi-Do", "Gyeongsangbuk-Do"],
          "Vietnam": ["Hai Phong"]
        }
      },
      {
        name: "LG Innotek Company Limited",
        locations: {
          "South Korea": ["Gyeonggi-Do", "Gyeongsangbuk-Do"],
          "Vietnam": ["Hai Phong"]
        }
      },
      {
        name: "Lingyi iTech (Guangdong) Company",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu", "Sichuan"],
          "India": ["Tamil Nadu"],
          "Vietnam": ["Bac Ninh"]
        }
      },
      {
        name: "Lite-On Technology Corporation",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu", "Shanghai"]
        }
      },
      {
        name: "Luen Fung Group",
        locations: {
          "China mainland": ["Guangdong"]
        }
      },
      {
        name: "Lumentum Holdings Incorporated",
        locations: {
          "Taiwan": ["Taiwan"],
          "United States": ["California"]
        }
      },
      {
        name: "Lumileds Holding B.V.",
        locations: {
          "Malaysia": ["Penang"],
          "Singapore": ["Singapore"]
        }
      },
      {
        name: "Luxshare Precision Industry Company Limited",
        locations: {
          "China mainland": ["Anhui", "Guangdong", "Jiangsu", "Jiangxi", "Zhejiang"],
          "Vietnam": ["Bac Giang", "Nghe An"]
        }
      },
      {
        name: "LX Semicon Co., Ltd.",
        locations: {
          "South Korea": ["Daejeon", "Gyeongsangbuk-Do"]
        }
      },
      {
        name: "Marian Incorporated",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu"]
        }
      },
      {
        name: "MicroChip Technology Incorporated",
        locations: {
          "Philippines": ["Laguna"]
        }
      },
      {
        name: "Micron Technology Incorporated",
        locations: {
          "China mainland": ["Shaanxi"],
          "Japan": ["Hiroshima"],
          "Singapore": ["Singapore"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "MinebeaMitsumi Incorporated",
        locations: {
          "Cambodia": ["Phnom Penh"],
          "China mainland": ["Shanghai"],
          "Japan": ["Aomori", "Hokkaido", "Miyazaki", "Tokyo"],
          "Philippines": ["Cebu"],
          "Thailand": ["Lop Buri", "Phra Nakhon Si Ayutthaya"]
        }
      },
      {
        name: "Molex Incorporated",
        locations: {
          "China mainland": ["Shanghai"],
          "Japan": ["Kagoshima", "Shizuoka"],
          "Malaysia": ["Penang"],
          "Mexico": ["Sonora"],
          "Singapore": ["Singapore"],
          "South Korea": ["Gyeonggi-Do"],
          "Vietnam": ["Hanoi"]
        }
      },
      {
        name: "Murata Manufacturing Company Limited",
        locations: {
          "China mainland": ["Chengdu", "Guangdong", "Jiangsu"],
          "Germany": ["Saxony"],
          "Japan": ["Aomori", "Fukui", "Fukushima", "Ibaraki", "Ishikawa", "Iwate", "Kagoshima", "Miyagi", "Miyazaki", "Nagano", "Okayama", "Shiga", "Shimane", "Toyama"],
          "Malaysia": ["Perak"],
          "Philippines": ["Pampanga"],
          "Singapore": ["Singapore"],
          "Taiwan": ["Taiwan"],
          "Thailand": ["Bangkok", "Lamphun"],
          "United States": ["California", "Texas", "Vermont"],
          "Vietnam": ["Da Nang", "Tien Giang"]
        }
      },
      {
        name: "Nanofilm Technologies International Private Limited",
        locations: {
          "China mainland": ["Shanghai"],
          "Vietnam": ["Hai Duong"]
        }
      },
      {
        name: "Nan Ya PCB Corporation",
        locations: {
          "China mainland": ["Jiangsu"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Nichia Corporation",
        locations: {
          "Japan": ["Tokushima"]
        }
      },
      {
        name: "Nidec Corporation",
        locations: {
          "China mainland": ["Guangdong"],
          "Philippines": ["Laguna"],
          "Thailand": ["Phra Nakhon Si Ayutthaya"]
        }
      },
      {
        name: "Nissha Company Limited",
        locations: {
          "Japan": ["Hyogo", "Ishikawa"]
        }
      },
      {
        name: "Nitto Denko Corporation",
        locations: {
          "China mainland": ["Guangdong", "Shanghai"],
          "Japan": ["Aichi", "Hiroshima", "Mie", "Osaka", "Toyohashi"],
          "South Korea": ["Gyeonggi-Do"]
        }
      },
      {
        name: "NOK Corporation",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu"],
          "Japan": ["Ibaraki"],
          "Thailand": ["Phra Nakhon Si Ayutthaya"],
          "Vietnam": ["Hung Yen"]
        }
      },
      {
        name: "Nordic Semiconductor ASA",
        locations: {
          "Philippines": ["Laguna"],
          "Singapore": ["Singapore"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "NXP Semiconductors N.V.",
        locations: {
          "China mainland": ["Jiangsu", "Shanghai"],
          "Germany": ["Dresden"],
          "Japan": ["Okayama"],
          "Netherlands": ["Nijmegen"],
          "Singapore": ["Singapore"],
          "Taiwan": ["Taiwan"],
          "Thailand": ["Chachoengsao", "Phra Nakhon Si Ayutthaya"]
        }
      },
      {
        name: "ON Semiconductor Corporation",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu", "Shanghai", "Sichuan"],
          "Czech Republic": ["Zlin"],
          "India": ["Tamil Nadu"],
          "Israel": ["Israel"],
          "Japan": ["Chubu", "Fukushima", "Niigata", "Okayama", "Toyama"],
          "Malaysia": ["Negeri Sembilan", "Penang", "Selangor"],
          "Philippines": ["Cebu", "Laguna", "Tarlac"],
          "Singapore": ["Singapore"],
          "South Korea": ["Gyeonggi-Do"],
          "Taiwan": ["Taiwan"],
          "Thailand": ["Ayutthaya", "Bangkok", "Chachoengsao", "Phra Nakhon Si Ayutthaya"],
          "United States": ["Arizona", "Idaho", "Maine", "Oregon", "Pennsylvania", "Texas", "Utah"]
        }
      },
      {
        name: "Paishing Technology Company",
        locations: {
          "China mainland": ["Guangdong"]
        }
      },
      {
        name: "Parade Technologies Limited",
        locations: {
          "South Korea": ["Gwangju"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Pegatron Corporation",
        locations: {
          "China mainland": ["Jiangsu", "Shanghai"],
          "India": ["Tamil Nadu"]
        }
      },
      {
        name: "Phone In Mag-Electronics Company Limited",
        locations: {
          "China mainland": ["Guangdong", "Henan", "Jiangsu"]
        }
      },
      {
        name: "Pioneer Material Precision Tech Company Limited",
        locations: {
          "China mainland": ["Chongqing", "Guangdong", "Jiangsu"]
        }
      },
      {
        name: "Platinum Optics Technology Incorporated",
        locations: {
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "POSCO International",
        locations: {
          "China mainland": ["Shanghai"],
          "South Korea": ["Gyeonggi-Do"]
        }
      },
      {
        name: "Power Integrations Incorporated",
        locations: {
          "Japan": ["Kagoshima", "Miyagi", "Oita", "Yamagata"],
          "Malaysia": ["Perak"],
          "Taiwan": ["Taiwan"],
          "Thailand": ["Chachoengsao", "Phra Nakhon Si Ayutthaya"],
          "United States": ["Texas"]
        }
      },
      {
        name: "Primax Electronics Limited",
        locations: {
          "China mainland": ["Guangdong"]
        }
      },
      {
        name: "Qorvo Incorporated",
        locations: {
          "China mainland": ["Beijing", "Guangdong", "Jiangsu", "Shandong"],
          "Costa Rica": ["Heredia"],
          "Japan": ["Toyama"],
          "Malaysia": ["Perak"],
          "Singapore": ["Singapore"],
          "South Korea": ["Gwangju", "Gyeongsangbuk-Do", "Incheon"],
          "Taiwan": ["Taiwan"],
          "United States": ["New York", "North Carolina", "Oregon", "Texas", "Vermont"]
        }
      },
      {
        name: "Quadrant Solutions",
        locations: {
          "China mainland": ["Zhejiang"]
        }
      },
      {
        name: "Qualcomm Incorporated",
        locations: {
          "China mainland": ["Beijing", "Shanghai", "Tianjin"],
          "Germany": ["Dresden"],
          "Philippines": ["Laguna"],
          "Singapore": ["Singapore"],
          "South Korea": ["Chungcheongbuk-Do", "Gwangju", "Gyeonggi-Do", "Incheon"],
          "Taiwan": ["Taiwan"],
          "United States": ["New York", "Texas"]
        }
      },
      {
        name: "Quanta Computer Incorporated",
        locations: {
          "China mainland": ["Chongqing", "Shanghai"],
          "Thailand": ["Chon Buri"],
          "Vietnam": ["Nam Dinh"]
        }
      },
      {
        name: "R.R. Donnelley and Sons Company",
        locations: {
          "China mainland": ["Guangdong", "Henan", "Jiangsu", "Shanghai", "Sichuan"],
          "Vietnam": ["Bac Ninh"]
        }
      },
      {
        name: "Radiant Opto-Electronics Corporation",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu"]
        }
      },
      {
        name: "Renesas Electronics Corporation",
        locations: {
          "China mainland": ["Sichuan"],
          "Japan": ["Shiga"],
          "Malaysia": ["Penang"],
          "Taiwan": ["Taiwan"],
          "United States": ["California", "Minnesota"]
        }
      },
      {
        name: "Robert Bosch GmbH",
        locations: {
          "China mainland": ["Jiangsu"],
          "Germany": ["Reutlingen"]
        }
      },
      {
        name: "Rohm Company Limited",
        locations: {
          "China mainland": ["Tianjin"],
          "Japan": ["Fukuoka", "Ibaraki", "Kyoto", "Okayama"],
          "Malaysia": ["Kelantan"],
          "Philippines": ["Cavite"],
          "Thailand": ["Pathum Thani"]
        }
      },
      {
        name: "SABIC - Saudi Arabian Oil Company",
        locations: {
          "China mainland": ["Guangdong", "Shanghai"],
          "Singapore": ["Singapore"],
          "United States": ["Indiana"]
        }
      },
      {
        name: "Samsung Electro-Mechanics Company Limited",
        locations: {
          "China mainland": ["Tianjin"],
          "Philippines": ["Laguna"],
          "South Korea": ["Busan", "Sejong"],
          "Thailand": ["Chachoengsao"]
        }
      },
      {
        name: "Samsung Electronics Company Limited",
        locations: {
          "China mainland": ["Jiangsu", "Shaanxi"],
          "South Korea": ["Chungcheongnam-Do", "Gyeonggi-Do"],
          "United States": ["Texas"],
          "Vietnam": ["Bac Ninh"]
        }
      },
      {
        name: "Samsung SDI Company Limited",
        locations: {
          "China mainland": ["Tianjin"],
          "South Korea": ["Chungcheongnam-Do"]
        }
      },
      {
        name: "San'an Optoelectronics Co., Ltd.",
        locations: {
          "China mainland": ["Fujian"]
        }
      },
      {
        name: "Shandong Innovation Group",
        locations: {
          "China mainland": ["Shandong"]
        }
      },
      {
        name: "Shanghai Industrial Holdings Limited",
        locations: {
          "China mainland": ["Henan", "Jiangsu", "Shandong", "Sichuan"],
          "Vietnam": ["Bac Ninh"]
        }
      },
      {
        name: "Sharp Corporation",
        locations: {
          "China mainland": ["Jiangsu"],
          "Japan": ["Ishikawa", "Mie"],
          "Vietnam": ["Binh Duong"]
        }
      },
      {
        name: "Shenzhen BSC technology Co., Ltd.",
        locations: {
          "China mainland": ["Guangdong"]
        }
      },
      {
        name: "Shenzhen Desay Battery Technology Company Limited",
        locations: {
          "China mainland": ["Guangdong"],
          "Vietnam": ["Bac Giang"]
        }
      },
      {
        name: "Shenzhen Everwin Precision Technology Company Limited",
        locations: {
          "China mainland": ["Guangdong"]
        }
      },
      {
        name: "Shenzhen Forceblack Technology Co., Ltd",
        locations: {
          "China mainland": ["Guangdong"]
        }
      },
      {
        name: "Shenzhen Linkconn Electronics Co., Ltd.",
        locations: {
          "China mainland": ["Jiangsu"]
        }
      },
      {
        name: "Shenzhen Sunway Communication Company Limited",
        locations: {
          "China mainland": ["Beijing", "Guangdong", "Jiangsu"],
          "Vietnam": ["Vinh Phuc"]
        }
      },
      {
        name: "Shenzhen YUTO Packaging Technology Company Limited",
        locations: {
          "China mainland": ["Guangdong", "Henan", "Jiangsu", "Shanghai", "Sichuan"],
          "India": ["Karnataka"],
          "Vietnam": ["Bac Ninh"]
        }
      },
      {
        name: "Shin Zu Shing Company Limited",
        locations: {
          "China mainland": ["Jiangsu"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Simplo Technology Company Limited",
        locations: {
          "China mainland": ["Jiangsu"]
        }
      },
      {
        name: "SK hynix Incorporated",
        locations: {
          "China mainland": ["Chongqing", "Jiangsu"],
          "South Korea": ["Chungcheongbuk-Do", "Gyeonggi-Do"]
        }
      },
      {
        name: "Skyworks Solutions Incorporated",
        locations: {
          "China mainland": ["Guangdong"],
          "Japan": ["Osaka"],
          "Mexico": ["Baja California"],
          "Singapore": ["Singapore"],
          "South Korea": ["Gwangju", "Gyeonggi-Do", "Incheon"],
          "Taiwan": ["Taiwan"],
          "United States": ["California", "Massachusetts", "Texas", "Vermont"]
        }
      },
      {
        name: "Solvay S.A.",
        locations: {
          "China mainland": ["Jiangsu"],
          "United States": ["Georgia"]
        }
      },
      {
        name: "Sony Corporation",
        locations: {
          "Japan": ["Aichi", "Kagoshima", "Kumamoto", "Miyagi", "Miyazaki", "Nagasaki", "Oita", "Yamagata"],
          "Malaysia": ["Perak"],
          "South Korea": ["Chungcheongbuk-Do"],
          "Taiwan": ["Taiwan"],
          "Thailand": ["Pathum Thani"]
        }
      },
      {
        name: "STMicroelectronics N.V.",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu", "Jiangxi", "Shandong", "Shanghai"],
          "France": ["Auvergne-Rhône-Alpes", "Centre-Val De Loire", "Provence-Alpes-Còte D'Azur"],
          "Italy": ["Lombardy", "Sicily"],
          "Malaysia": ["Johor", "Perak", "Selangor"],
          "Malta": ["Malta"],
          "Morocco": ["Casablanca-Settat"],
          "Philippines": ["Laguna"],
          "Singapore": ["Singapore"],
          "South Korea": ["Gwangju", "Incheon"],
          "Taiwan": ["Taiwan"],
          "Thailand": ["Bangkok", "Chachoengsao"],
          "United States": ["Washington"]
        }
      },
      {
        name: "Stora Enso Oyj",
        locations: {
          "China mainland": ["Guangdong", "Hebei", "Jiangsu"]
        }
      },
      {
        name: "Sumida Corporation",
        locations: {
          "China mainland": ["Guangdong", "Hunan"]
        }
      },
      {
        name: "Sumitomo Chemical Company Limited",
        locations: {
          "China mainland": ["Jiangsu"],
          "Japan": ["Ehime"]
        }
      },
      {
        name: "Sumitomo Electric Industries Limited",
        locations: {
          "China mainland": ["Guangdong"],
          "Japan": ["Shiga"],
          "Philippines": ["Laguna"],
          "Vietnam": ["Hanoi"]
        }
      },
      {
        name: "Sunny Optical Technology Co., Ltd.",
        locations: {
          "China mainland": ["Zhejiang"]
        }
      },
      {
        name: "Sunrex Technology Corporation",
        locations: {
          "China mainland": ["Jiangsu"]
        }
      },
      {
        name: "Sunwoda Electronic Company Limited",
        locations: {
          "China mainland": ["Guangdong", "Zhejiang"],
          "India": ["Uttar Pradesh"],
          "Vietnam": ["Bac Giang"]
        }
      },
      {
        name: "Suzhou Anjie Technology Company Limited",
        locations: {
          "China mainland": ["Jiangsu"]
        }
      },
      {
        name: "Suzhou Dongshan Precision Manufacturing Company Limited",
        locations: {
          "China mainland": ["Jiangsu"]
        }
      },
      {
        name: "Suzhou Zhongjiemai Panel Industry Technology Company Limited",
        locations: {
          "China mainland": ["Jiangsu"]
        }
      },
      {
        name: "Synaptics Incorporated",
        locations: {
          "Japan": ["Ibaraki"]
        }
      },
      {
        name: "Taiwan Hodaka Technology Company Limited",
        locations: {
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Taiwan Semiconductor Manufacturing Company Limited",
        locations: {
          "China mainland": ["Shanghai"],
          "Singapore": ["Singapore"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Taiwan Surface Mounting Technology Corporation",
        locations: {
          "China mainland": ["Anhui", "Jiangsu"]
        }
      },
      {
        name: "Taiyo Yuden Company Limited",
        locations: {
          "China mainland": ["Guangdong"],
          "Japan": ["Fukushima", "Gunma", "Niigata", "Wakayama"],
          "Malaysia": ["Sarawak"],
          "Philippines": ["Cebu"],
          "South Korea": ["Gyeongsangnam-Do"]
        }
      },
      {
        name: "Tata Electronics",
        locations: {
          "India": ["Tamil Nadu"]
        }
      },
      {
        name: "TDK Corporation",
        locations: {
          "China mainland": ["Fujian", "Guangdong", "Liaoning", "Shandong"],
          "Germany": ["Rodenberg"],
          "India": ["Haryana"],
          "Japan": ["Akita", "Iwate", "Nagano", "Yamagata", "Yamanashi"]
        }
      },
      {
        name: "Texas Instruments Incorporated",
        locations: {
          "China mainland": ["Jiangsu", "Sichuan"],
          "Germany": ["Bavaria"],
          "Japan": ["Fukushima", "Ibaraki", "Niigata"],
          "Malaysia": ["Malacca (Melaka)", "Selangor"],
          "Philippines": ["Metro Manila", "Pampanga"],
          "Singapore": ["Singapore"],
          "South Korea": ["Gyeonggi-Do"],
          "Taiwan": ["Taiwan"],
          "Thailand": ["Ayutthaya"],
          "United States": ["Maine", "Texas", "Utah"]
        }
      },
      {
        name: "Tongda Group Holdings Limited",
        locations: {
          "China mainland": ["Fujian", "Guangdong"]
        }
      },
      {
        name: "Toyoda Gosei Co., Limited",
        locations: {
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "TPK Holding Company Limited",
        locations: {
          "China mainland": ["Fujian"]
        }
      },
      {
        name: "Trinseo S.A.",
        locations: {
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Tripod Technology Corporation",
        locations: {
          "China mainland": ["Hubei", "Jiangsu"]
        }
      },
      {
        name: "Tsujiden Company Limited",
        locations: {
          "Japan": ["Nagasaki"]
        }
      },
      {
        name: "TXC Corporation",
        locations: {
          "China mainland": ["Chongqing", "Zhejiang"],
          "Japan": ["Aomori"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Unimicron Technology Corporation",
        locations: {
          "China mainland": ["Jiangsu"],
          "Japan": ["Hokkaido"],
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Unisteel Technology Limited (SFS Group)",
        locations: {
          "China mainland": ["Jiangsu", "Shanghai"]
        }
      },
      {
        name: "Unitech Printed Circuit Board Corporation",
        locations: {
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "United Test and Assembly Center Limited",
        locations: {
          "China mainland": ["Guangdong"],
          "Singapore": ["Singapore"],
          "Thailand": ["Bangkok", "Chachoengsao"]
        }
      },
      {
        name: "VARTA Microbattery GmbH",
        locations: {
          "Germany": ["Baden-Württemberg", "Bavaria"]
        }
      },
      {
        name: "Viavi Solutions Incorporated",
        locations: {
          "China mainland": ["Jiangsu"]
        }
      },
      {
        name: "Western Digital Corporation",
        locations: {
          "China mainland": ["Shanghai"],
          "Japan": ["Mie"],
          "Malaysia": ["Penang"]
        }
      },
      {
        name: "Winbond Electronics Corporation",
        locations: {
          "Taiwan": ["Taiwan"]
        }
      },
      {
        name: "Wingtech Technology Co., Ltd.",
        locations: {
          "China mainland": ["Guangdong", "Yunnan", "Zhejiang"]
        }
      },
      {
        name: "Wistron Corporation",
        locations: {
          "China mainland": ["Guangdong", "Jiangsu"],
          "India": ["Karnataka"]
        }
      },
      {
        name: "Yageo Corporation",
        locations: {
          "China mainland": ["Fujian", "Guangdong", "Jiangsu", "Shanghai"],
          "Indonesia": ["Mukakuning"],
          "Mexico": ["Nuevo Leon", "Tamaulipas"],
          "Taiwan": ["Taiwan"],
          "Thailand": ["Chachoengsao"],
          "Vietnam": ["Dong Nai"]
        }
      },
      {
        name: "Young Poong Corporation",
        locations: {
          "South Korea": ["Gyeonggi-Do"],
          "Vietnam": ["Vinh Phuc"]
        }
      },
      {
        name: "Zhejiang Tony Electronic Co., Ltd.",
        locations: {
          "China mainland": ["Zhejiang"]
        }
      },
      {
        name: "Zhen Ding Technology Holding Limited",
        locations: {
          "China mainland": ["Guangdong", "Hebei", "Jiangsu"],
          "India": ["Tamil Nadu"]
        }
      },
      {
        name: "Zhenghe Group",
        locations: {
          "China mainland": ["Guangdong"]
        }
      },
      {
        name: "Zhuhai CosMX Battery Co., Ltd.",
        locations: {
          "China mainland": ["Chongqing", "Guangdong"]
        }
      }
    ]
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = APPLE_SUPPLIER_DATA;
  }
  if (root) {
    root.APPLE_SUPPLIER_DATA = APPLE_SUPPLIER_DATA;
  }
})(typeof window !== "undefined" ? window : globalThis);
