// public/intro/intro.js — Intro HIKIMORI digambar langsung oleh kode (WebGL2, tanpa video dan tanpa library).
// Tulis ulang dari waktu.py, efek.py, dan logo3d.py (pembuat video acuan): waktu, kamera, jalur cahaya, dan partikel memakai rumus yang sama.
// hkIntro(wadah) -> { render(detik), start(selesai) } atau galat bila WebGL2 tidak tersedia. Dipanggil dari index.html.
window.hkIntro = function (host) {
  'use strict';
  var DUR = 18, SPEED = 3; // naskah 18 detik diputar 3x: 6 detik di layar
  var H = [467,88,467,194,523,196,523,279,522,281,455,281,455,302,426,318,426,340,430,349,448,356,459,366,461,377,448,400,467,405,474,424,524,425,524,495,457,495,455,418,361,419,361,519,412,520,422,536,427,560,436,563,442,569,437,593,444,606,444,637,524,639,523,721,491,721,485,717,482,710,472,709,466,711,461,715,457,728,450,730,446,734,446,752,457,759,463,770,463,815,470,820,512,820,523,826,525,865,670,865,670,582,810,582,810,865,1023,865,1024,88,810,88,810,351,670,351,670,88];
  var CHIPS = [[258,47,64,65,0],[157,126,44,44,1],[344,179,64,65,0],[38,211,73,41,0],[206,219,59,61,0],[326,295,65,63,1],[77,323,59,59,1],[206,356,66,69,0],[266,463,30,33,1],[219,474,15,15,0],[112,498,66,68,0],[53,521,33,18,0],[300,538,40,38,0],[234,620,37,34,1],[322,634,60,61,0],[78,668,74,76,1],[288,742,39,40,1],[227,801,46,47,0]];
  var JUDUL = [[[77,1001,76,1252,137,1252,139,1153,221,1153,222,1252,283,1252,283,1002,222,1002,220,1098,137,1099,137,1002]],[[370,1001,368,1253,431,1253,431,1001]],[[510,1001,510,1252,571,1252,574,1160,643,1252,719,1253,620,1123,716,1001,642,1002,574,1092,572,1002]],[[787,1001,787,1253,850,1253,850,1003]],[[927,1001,944,1001,1048,1145,1150,1001,1170,1001,1170,1254,1113,1254,1113,1151,1047,1240,983,1151,983,1254,927,1254]],[[1508,1131,1505,1160,1499,1180,1486,1206,1468,1228,1451,1242,1427,1256,1399,1265,1371,1268,1343,1265,1322,1259,1297,1246,1274,1228,1256,1206,1243,1180,1236,1153,1234,1131,1236,1110,1243,1082,1256,1057,1274,1035,1291,1021,1315,1006,1343,998,1371,995,1399,998,1427,1006,1446,1017,1468,1035,1486,1057,1499,1082,1505,1103],[1445,1131,1443,1147,1438,1161,1431,1175,1424,1183,1416,1190,1403,1198,1389,1203,1373,1205,1358,1204,1343,1200,1329,1192,1318,1182,1308,1170,1301,1156,1298,1141,1297,1131,1298,1120,1302,1105,1309,1092,1318,1079,1326,1073,1339,1065,1354,1059,1369,1057,1385,1059,1395,1061,1409,1068,1421,1077,1431,1089,1439,1102,1444,1117]],[[1580,1001,1687,1001,1702,1002,1716,1005,1733,1014,1745,1022,1755,1033,1765,1049,1772,1067,1774,1086,1772,1105,1768,1119,1764,1128,1753,1144,1739,1157,1723,1167,1790,1254,1720,1254,1643,1150,1643,1254,1580,1254],[1643,1050,1681,1051,1692,1054,1702,1060,1706,1066,1710,1072,1712,1084,1712,1091,1710,1098,1706,1105,1702,1111,1692,1117,1681,1120,1643,1120]],[[1863,1001,1861,1253,1924,1253,1925,1002]]];
  var SLOGAN = [[[85,1453,78,1454,72,1456,64,1462,60,1466,55,1477,53,1485,53,1493,55,1501,58,1507,61,1513,68,1519,75,1523,82,1525,95,1525,103,1523,110,1519,115,1515,116,1512,109,1505,107,1505,99,1511,91,1513,81,1512,77,1510,71,1504,67,1496,67,1482,71,1474,74,1470,81,1466,88,1465,95,1465,101,1468,106,1472,107,1472,114,1465,114,1464,110,1459,101,1454,90,1452]],[[157,1473,151,1472,146,1474,139,1480,137,1474,129,1474,127,1475,126,1522,128,1524,137,1524,139,1523,139,1497,141,1491,144,1486,148,1484,152,1484,158,1485,159,1484,159,1476]],[[164,1480,164,1483,169,1488,178,1482,186,1482,192,1484,194,1487,196,1491,196,1492,194,1494,186,1493,178,1493,171,1494,165,1499,161,1505,161,1512,163,1517,166,1521,169,1524,176,1526,184,1525,189,1523,195,1519,196,1519,196,1523,198,1524,206,1524,208,1523,208,1489,207,1484,203,1478,196,1474,184,1472,173,1474],[174,1504,176,1502,181,1500,188,1500,194,1502,196,1504,196,1506,194,1510,190,1514,186,1516,181,1516,176,1514,174,1512,173,1510]],[[244,1453,235,1453,228,1455,222,1461,220,1466,220,1473,219,1474,214,1474,212,1475,213,1483,218,1484,220,1486,220,1522,222,1524,231,1524,233,1522,233,1486,235,1484,243,1484,244,1483,244,1475,242,1474,234,1474,233,1472,233,1468,235,1465,237,1463,245,1463,246,1455]],[[258,1460,257,1463,256,1473,250,1474,249,1476,249,1483,255,1484,257,1486,257,1514,260,1520,264,1523,271,1526,278,1525,282,1523,282,1516,281,1514,273,1515,270,1512,270,1486,272,1484,281,1484,282,1482,282,1476,280,1474,271,1474,270,1473,269,1461]],[[296,1450,292,1453,290,1456,290,1459,293,1464,298,1465,303,1462,305,1459,305,1456,302,1452,299,1450]],[[294,1474,292,1474,291,1476,291,1522,293,1524,301,1524,304,1522,304,1475,301,1474]],[[356,1477,352,1474,346,1472,341,1472,335,1474,327,1479,326,1475,325,1474,317,1474,315,1475,315,1523,325,1524,327,1523,328,1491,333,1485,337,1483,341,1483,345,1484,348,1489,349,1523,351,1524,359,1524,361,1523,361,1488,360,1482]],[[384,1474,379,1477,375,1481,370,1489,369,1501,370,1509,373,1515,377,1519,385,1523,390,1524,399,1523,407,1518,409,1520,408,1527,407,1530,403,1533,398,1536,389,1535,386,1533,381,1528,373,1531,372,1533,377,1540,385,1545,394,1546,404,1545,410,1543,415,1539,418,1534,420,1529,421,1522,421,1476,418,1474,411,1474,410,1474,408,1477,407,1478,401,1474,395,1473],[392,1484,398,1484,402,1485,406,1490,408,1494,408,1502,407,1506,402,1511,397,1513,393,1513,388,1511,384,1507,382,1502,382,1493,384,1488,387,1486]],[[455,1454,454,1456,454,1523,456,1524,482,1524,490,1522,496,1519,501,1516,507,1509,511,1499,512,1493,511,1480,507,1469,499,1460,490,1456,482,1454],[469,1466,481,1466,488,1468,494,1473,497,1478,499,1486,499,1494,497,1500,495,1504,491,1508,485,1511,479,1512,469,1512,467,1510,467,1468]],[[527,1450,525,1451,522,1454,522,1459,524,1464,530,1465,533,1464,535,1462,536,1456,533,1452,530,1450]],[[525,1474,523,1476,523,1522,525,1524,533,1524,535,1522,535,1476,533,1474]],[[559,1474,553,1478,550,1481,546,1487,544,1494,544,1503,546,1510,548,1515,553,1519,558,1523,566,1524,573,1524,582,1518,584,1521,583,1526,580,1532,574,1536,567,1536,564,1535,561,1533,556,1528,550,1530,547,1533,553,1541,560,1545,570,1546,580,1545,585,1543,589,1540,593,1532,595,1528,595,1475,594,1474,586,1474,584,1475,582,1478,576,1474,570,1473,565,1473],[568,1483,574,1484,578,1486,581,1490,583,1494,583,1502,581,1507,577,1511,572,1513,567,1513,562,1511,558,1505,557,1502,557,1495,558,1490,563,1485]],[[611,1451,607,1454,606,1459,609,1464,613,1465,615,1465,620,1461,621,1459,621,1455,617,1451,615,1450]],[[609,1474,607,1475,607,1476,607,1521,609,1524,618,1524,620,1522,620,1476,618,1474]],[[636,1460,635,1462,635,1473,633,1474,628,1474,627,1476,627,1483,628,1484,634,1484,635,1485,636,1516,640,1522,645,1525,648,1526,656,1525,659,1523,659,1515,658,1514,651,1515,647,1510,647,1486,649,1484,658,1484,659,1482,659,1475,657,1474,649,1474,648,1473,647,1462,646,1460]],[[669,1480,669,1481,669,1483,674,1488,684,1482,694,1482,699,1486,701,1490,701,1493,699,1494,691,1493,683,1493,677,1494,671,1497,668,1501,666,1508,667,1516,669,1519,673,1523,681,1526,689,1525,694,1523,699,1519,701,1519,701,1523,702,1524,713,1523,713,1522,713,1490,713,1485,710,1480,702,1474,692,1472,679,1474],[679,1504,682,1502,686,1500,693,1500,699,1502,701,1504,701,1506,698,1511,695,1514,691,1516,686,1516,682,1514,679,1512,678,1509]],[[725,1454,723,1456,723,1522,725,1524,734,1524,736,1523,736,1521,736,1456,734,1454]],[[775,1454,774,1456,774,1522,776,1524,816,1523,817,1522,817,1514,816,1512,788,1512,786,1510,786,1496,787,1495,812,1494,814,1493,815,1492,814,1485,813,1484,788,1483,786,1482,787,1467,790,1466,814,1466,816,1464,815,1455,814,1454]],[[825,1474,825,1477,837,1492,840,1499,824,1523,826,1524,836,1523,846,1509,848,1508,858,1523,861,1524,872,1523,871,1521,856,1499,857,1496,870,1478,872,1476,872,1474,860,1474,851,1488,849,1489,847,1488,837,1474]],[[919,1474,912,1472,906,1472,900,1474,894,1478,893,1478,891,1474,883,1474,880,1475,880,1542,881,1545,892,1544,893,1542,893,1522,894,1520,904,1525,913,1525,922,1522,928,1514,932,1502,932,1494,928,1483,925,1479],[905,1483,910,1484,914,1486,919,1492,919,1496,918,1507,912,1513,908,1515,900,1513,895,1509,893,1503,893,1492,898,1486]],[[963,1472,954,1474,945,1481,939,1491,939,1504,939,1507,943,1515,949,1521,959,1525,968,1526,977,1523,980,1521,986,1516,986,1513,982,1510,980,1509,975,1514,971,1515,963,1516,958,1514,955,1510,953,1508,953,1504,954,1503,987,1503,989,1501,989,1494,986,1486,980,1477,974,1474],[953,1490,958,1484,962,1483,966,1482,971,1484,975,1488,976,1492,974,1493,955,1493,953,1492]],[[1030,1474,1026,1472,1021,1473,1017,1474,1012,1478,1010,1478,1009,1474,1000,1474,998,1475,998,1523,1009,1524,1010,1523,1011,1492,1015,1487,1019,1485,1024,1484,1030,1485,1030,1484,1031,1475]],[[1042,1450,1038,1453,1037,1459,1039,1463,1044,1465,1048,1464,1050,1462,1051,1457,1050,1454,1048,1452,1045,1450]],[[1039,1474,1037,1475,1037,1522,1040,1524,1049,1524,1050,1522,1050,1476,1049,1474,1047,1474]],[[1082,1473,1074,1475,1068,1479,1064,1483,1060,1490,1059,1496,1060,1504,1061,1510,1063,1514,1069,1521,1080,1525,1091,1525,1097,1523,1103,1520,1107,1516,1107,1513,1101,1509,1095,1513,1092,1515,1089,1516,1082,1515,1079,1514,1075,1510,1073,1506,1073,1503,1074,1503,1107,1503,1109,1500,1109,1492,1106,1484,1100,1477,1093,1474,1086,1472],[1073,1491,1075,1487,1079,1484,1082,1483,1086,1482,1094,1486,1097,1491,1095,1493,1075,1493,1073,1492]],[[1158,1476,1154,1474,1149,1472,1144,1472,1138,1474,1131,1479,1128,1474,1120,1474,1118,1475,1118,1522,1119,1523,1128,1524,1130,1523,1130,1493,1133,1487,1137,1484,1139,1483,1144,1483,1147,1484,1150,1487,1152,1491,1152,1523,1154,1524,1164,1523,1165,1521,1164,1486,1162,1480]],[[1195,1472,1188,1474,1184,1476,1177,1483,1173,1493,1173,1505,1177,1515,1184,1522,1193,1525,1203,1525,1209,1523,1214,1520,1219,1515,1220,1510,1211,1507,1204,1514,1200,1515,1193,1514,1188,1510,1185,1504,1184,1502,1185,1493,1190,1486,1196,1483,1203,1484,1212,1491,1219,1488,1220,1486,1216,1479,1210,1475,1201,1472]],[[1250,1472,1240,1475,1235,1478,1231,1483,1228,1487,1227,1493,1226,1504,1229,1513,1237,1521,1246,1525,1256,1526,1263,1524,1268,1521,1274,1516,1274,1513,1268,1509,1267,1509,1260,1515,1256,1516,1250,1516,1246,1514,1242,1510,1240,1507,1240,1504,1241,1503,1275,1503,1276,1500,1276,1492,1274,1485,1267,1478,1261,1474],[1240,1490,1243,1486,1246,1484,1253,1482,1257,1483,1261,1486,1263,1489,1263,1492,1261,1493,1242,1493,1240,1492]],[[1300,1472,1292,1474,1286,1479,1283,1485,1283,1490,1285,1495,1290,1499,1310,1506,1312,1509,1312,1512,1311,1514,1307,1516,1300,1516,1295,1514,1290,1509,1288,1509,1283,1512,1282,1515,1286,1520,1291,1523,1298,1525,1307,1526,1317,1522,1322,1518,1324,1513,1324,1505,1322,1501,1319,1498,1310,1495,1304,1494,1297,1491,1295,1489,1295,1486,1299,1482,1305,1482,1310,1483,1316,1487,1322,1483,1322,1481,1319,1477,1314,1474,1306,1472]],[[1350,1455,1350,1458,1358,1484,1358,1489,1367,1519,1369,1524,1378,1524,1381,1522,1394,1478,1396,1476,1397,1476,1398,1478,1411,1523,1414,1524,1422,1524,1424,1523,1442,1459,1442,1455,1441,1454,1431,1454,1429,1456,1419,1497,1417,1502,1416,1501,1414,1496,1404,1459,1402,1455,1392,1454,1391,1455,1378,1496,1376,1501,1374,1500,1363,1455,1361,1454]],[[1466,1472,1456,1475,1450,1479,1447,1482,1442,1492,1442,1504,1446,1515,1453,1521,1461,1525,1471,1526,1479,1524,1484,1521,1489,1516,1490,1515,1489,1513,1484,1509,1483,1509,1478,1513,1473,1515,1465,1515,1461,1514,1459,1511,1456,1508,1456,1504,1457,1503,1490,1502,1492,1500,1492,1494,1489,1485,1483,1478,1477,1474],[1456,1491,1458,1486,1461,1484,1469,1482,1475,1485,1477,1487,1479,1491,1477,1493,1458,1493,1456,1492]],[[1501,1454,1500,1456,1501,1523,1503,1524,1511,1524,1514,1519,1520,1523,1527,1526,1534,1525,1541,1523,1547,1517,1552,1509,1553,1496,1551,1488,1549,1483,1542,1476,1539,1474,1532,1472,1527,1472,1521,1474,1516,1478,1514,1478,1514,1477,1513,1455,1512,1454],[1525,1483,1530,1484,1535,1486,1540,1492,1540,1496,1540,1504,1538,1509,1533,1513,1528,1515,1521,1514,1517,1511,1514,1506,1513,1500,1514,1492,1516,1489,1520,1485]],[[1599,1454,1593,1458,1590,1463,1590,1472,1594,1479,1594,1481,1587,1487,1582,1496,1581,1505,1584,1513,1590,1521,1600,1525,1613,1525,1620,1523,1625,1521,1627,1521,1630,1525,1632,1525,1639,1519,1635,1513,1635,1510,1641,1499,1640,1497,1633,1494,1631,1495,1629,1499,1627,1501,1626,1501,1606,1476,1602,1470,1604,1465,1607,1463,1612,1464,1616,1469,1617,1469,1625,1466,1625,1463,1620,1457,1616,1454,1611,1453,1605,1453],[1600,1490,1602,1490,1603,1491,1618,1509,1618,1511,1616,1513,1609,1515,1603,1514,1599,1512,1596,1508,1594,1503,1594,1499,1596,1494]],[[1672,1455,1671,1456,1671,1523,1673,1524,1702,1523,1709,1521,1716,1517,1722,1513,1725,1508,1727,1503,1729,1496,1729,1482,1727,1475,1724,1468,1719,1462,1709,1456,1700,1454],[1685,1466,1696,1466,1704,1468,1712,1474,1715,1480,1717,1488,1715,1498,1712,1505,1704,1510,1696,1512,1686,1512,1684,1511,1684,1468]],[[1762,1472,1753,1474,1744,1481,1740,1485,1738,1492,1738,1504,1741,1514,1747,1521,1757,1525,1766,1526,1778,1522,1785,1516,1785,1513,1780,1510,1778,1509,1770,1515,1767,1516,1760,1515,1756,1513,1753,1511,1751,1506,1751,1504,1753,1503,1785,1503,1787,1501,1787,1493,1784,1485,1779,1478,1772,1474],[1751,1491,1753,1487,1757,1484,1762,1482,1765,1482,1769,1484,1772,1487,1774,1490,1774,1492,1772,1493,1753,1493,1751,1492]],[[1805,1474,1800,1476,1796,1480,1794,1485,1795,1493,1797,1496,1801,1499,1806,1501,1822,1506,1824,1508,1824,1512,1822,1514,1819,1516,1812,1516,1806,1514,1801,1509,1799,1509,1793,1513,1793,1515,1800,1522,1808,1525,1818,1526,1827,1523,1832,1520,1835,1515,1836,1508,1834,1503,1830,1499,1826,1496,1809,1491,1807,1489,1806,1486,1810,1483,1817,1482,1823,1484,1826,1487,1828,1487,1834,1483,1834,1481,1830,1477,1824,1474,1818,1472,1811,1472]],[[1849,1451,1845,1454,1844,1459,1848,1464,1853,1465,1856,1463,1858,1461,1858,1455,1855,1451]],[[1847,1474,1845,1476,1845,1522,1847,1524,1856,1524,1858,1522,1858,1476,1856,1474]],[[1883,1473,1880,1474,1875,1478,1871,1482,1868,1488,1867,1495,1868,1509,1871,1515,1875,1519,1883,1523,1888,1524,1895,1524,1904,1519,1905,1522,1905,1527,1901,1533,1896,1536,1886,1535,1878,1528,1871,1531,1870,1532,1870,1534,1876,1541,1882,1545,1891,1546,1902,1545,1907,1543,1912,1539,1915,1534,1917,1529,1918,1522,1918,1476,1915,1474,1907,1474,1906,1474,1905,1477,1903,1478,1898,1474,1894,1473],[1889,1484,1895,1484,1900,1486,1904,1490,1905,1494,1905,1503,1904,1506,1899,1511,1894,1513,1890,1513,1885,1511,1882,1508,1879,1503,1879,1495,1880,1491,1884,1486]],[[1969,1476,1965,1474,1960,1472,1955,1472,1949,1474,1942,1479,1939,1474,1931,1474,1929,1475,1929,1523,1931,1524,1939,1524,1941,1523,1941,1492,1943,1488,1947,1485,1950,1483,1958,1484,1961,1487,1962,1490,1963,1523,1965,1524,1973,1524,1975,1523,1975,1486,1973,1480]]];
  // ---------- hitungan dasar ----------
  var PI = Math.PI, sin = Math.sin, cos = Math.cos, exp = Math.exp, pow = Math.pow, max = Math.max, min = Math.min, floor = Math.floor;
  var clamp = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x; }, mix = function (a, b, k) { return a + (b - a) * k; };
  var smooth = function (t, a, b) { var x = clamp((t - a) / (b - a)); return x * x * x * (x * (6 * x - 15) + 10); };
  function random(seed) { return function () { seed = (seed + 0x6D2B79F5) | 0; var t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  var rnd = random(21), uni = function (a, b) { return a + (b - a) * rnd(); };
  var normal = function (s) { return s * Math.sqrt(-2 * Math.log(1 - rnd())) * cos(2 * PI * rnd()); };
  function interp(x, X, Y) { // X menaik
    if (x <= X[0]) return Y[0]; var n = X.length - 1; if (x >= X[n]) return Y[n];
    var a = 0, b = n; while (b - a > 1) { var m = (a + b) >> 1; if (X[m] <= x) a = m; else b = m; }
    return Y[a] + (Y[b] - Y[a]) * (x - X[a]) / (X[b] - X[a] || 1);
  }
  function pchip(X, Y) { // kurva halus tanpa melampaui titik kunci
    var n = X.length, h = [], d = [], m = [], i;
    for (i = 0; i < n - 1; i++) { h[i] = X[i + 1] - X[i]; d[i] = (Y[i + 1] - Y[i]) / h[i]; }
    for (i = 1; i < n - 1; i++) { var p = 2 * h[i] + h[i - 1], q = h[i] + 2 * h[i - 1]; m[i] = d[i - 1] * d[i] > 0 ? (p + q) / (p / d[i - 1] + q / d[i]) : 0; }
    m[0] = d[0]; m[n - 1] = d[n - 2];
    return function (x) {
      var i = 0; while (i < n - 2 && x >= X[i + 1]) i++;
      var s = (x - X[i]) / h[i], s2 = s * s, s3 = s2 * s;
      return (2 * s3 - 3 * s2 + 1) * Y[i] + (s3 - 2 * s2 + s) * h[i] * m[i] + (3 * s2 - 2 * s3) * Y[i + 1] + (s3 - s2) * h[i] * m[i + 1];
    };
  }

  // ---------- waktu (detik di layar) dan jam cerita ----------
  var INK = [.12, 1.75], SOLID = 4.75, HIT = 5.9, T_SOLID = 5, PULL = [5.1, 6.5], RELEASE = 6.74, T_HIT = 6.92, DONE = 10.9;
  var TITLE = [7.7, DONE], BAR = [8.7, DONE], TAG = [9, DONE], STAR = 10.5, GLINT = [8.8, STAR];
  var TAG_OUT = [14.1, 14.75], BAR_OUT = [14.4, 14.75], TITLE_OUT = [14.25, 14.95], ERODE = [[-9.6, .3, 1.5, 9.3], [14.45, 15.5, 15.5, 16.2]], MELT = [17.05, 17.93];
  var clockT = [], clockB = [];
  (function () {
    var v1 = pchip([0, .45, 1.1, 1.75, 2.4, 3, 3.6, 4.2, T_SOLID], [.62, .62, 1.15, .75, 1.2, .85, 1, .8, .62]), v2 = pchip([T_HIT, T_HIT + .15, 7.7, 8.4, 9.5, DUR], [1.2, .32, .55, .95, 1, 1]);
    var N = 3600, prev = 0, sum = 0, raw = [];
    for (var i = 0; i <= N; i++) {
      var t = DUR * i / N, v = t < T_SOLID ? v1(t) : t < T_HIT ? (HIT - SOLID) / (T_HIT - T_SOLID) : v2(t);
      if (i) sum += (v + prev) / 2 * DUR / N; prev = v; clockT.push(t); raw.push(sum);
    }
    var s = interp(T_SOLID, clockT, raw), h = interp(T_HIT, clockT, raw);
    for (i = 0; i <= N; i++) clockB.push(clockT[i] < T_SOLID ? raw[i] * SOLID / s : clockT[i] < T_HIT ? SOLID + (raw[i] - s) * (HIT - SOLID) / (h - s) : HIT + raw[i] - h);
  })();
  var story = function (t) { return interp(t, clockT, clockB); };

  // ---------- ukuran layar; dunia: x kanan, y atas, z ke arah penonton ----------
  var U = .01, CX = 1000.5, CY = 780, LENS = 85 / 36, W, HT, BASE, M, TALL = innerHeight >= innerWidth;
  var world = function (px, py, d) { return [(px - CX) * U, (CY - py) * U, d]; };

  // ---------- ketapel ----------
  function tension(t) {
    if (t < PULL[0]) return 0;
    if (t < RELEASE) { var x = clamp((t - PULL[0]) / (PULL[1] - PULL[0])); return 1 - pow(1 - x * x * (3 - 2 * x), 1.5) + .05 * smooth(t, PULL[1], RELEASE); }
    if (t < T_HIT) return 1.05 * (1 - pow((t - RELEASE) / (T_HIT - RELEASE), 1.7));
    var a = t - T_HIT; return -.3 * exp(-4.2 * a) * sin(15 * a);
  }
  var shiver = function (t) { return t < RELEASE ? smooth(t, PULL[0] + .6, PULL[1] + .1) * sin(t * 2 * PI * 17) : 0; };
  var boxShift = function (t) { var k = tension(t); return [7.5 * max(0, k) + .05 * shiver(t), -6.2 * max(0, k) + .035 * shiver(t + .3), -11 * k - 6 * min(0, k)]; };
  var hTilt = function (t) { var k = tension(t) + .02 * shiver(t); return .16 * k + .25 * min(0, k); };
  function arrowPose(t) {
    var come = 1 - pow(1 - clamp((t - PULL[0] - .1) / 1.35), 3), draw = smooth(t, PULL[0] + .7, RELEASE);
    var p = [(TALL ? -6.8 : -7) + 13 * (1 - come) - 1.6 * draw + .06 * shiver(t), 4.2 + 1.2 * draw + .05 * shiver(t + .2), (TALL ? 12 : 16) + 4 * draw], r = [.1, .05 + .08 * draw, .12 * (1 - come)];
    if (t > RELEASE) { var x = min(1, (t - RELEASE) / (T_HIT - RELEASE)), a = 1 - pow(x, 1.8), b = 1 - pow(x, 1.3); p = p.map(function (v) { return v * a; }); r = r.map(function (v) { return v * b; }); }
    return [p, r];
  }

  // ---------- kamera ----------
  var cam = {};
  var dot = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }, cross = function (a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; };
  var sub = function (a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; }, unit = function (a) { var l = Math.sqrt(dot(a, a)) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  function aim(t) {
    var s = smooth(story(t), .8, 5), back = smooth(t, 7.05, 8.9) * (1 - smooth(t, 14.55, 16.05)), rest = smooth(t, T_HIT, 9.5), side = smooth(t, 4.7, 6.3) * (1 - smooth(t, RELEASE - .04, T_HIT + .6));
    var az = (-23 * side - 46 * (1 - s) - 9 * s * (1 - rest)) * PI / 180, el = (16 * side + 20 * (1 - s) + 5 * s * (1 - rest)) * PI / 180;
    var dist = TALL ? 61 - 2 * back : 74 + 16 * back - 3 * back * smooth(t, 8.2, 14.6), tgt = [0, 3.34 * (1 - back), 0];
    cam.p = [dist * sin(az) * cos(el), tgt[1] + dist * sin(el), dist * cos(az) * cos(el)];
    cam.f = unit(sub(tgt, cam.p)); cam.r = unit(cross(cam.f, [0, 1, 0])); cam.u = cross(cam.r, cam.f);
  }
  function project(p) { // -> [x, y (ke bawah), piksel per satuan]
    var q = sub(p, cam.p), s = LENS * BASE / max(dot(q, cam.f), .5);
    return [W / 2 + dot(q, cam.r) * s, HT / 2 - dot(q, cam.u) * s, s];
  }

  // ---------- bentuk (piksel logo) ----------
  function arc(cx, cy, r, a0, a1, n) { var o = []; for (var i = 0; i <= n; i++) { var a = (a0 + (a1 - a0) * i / n) * PI / 180; o.push([cx + r * cos(a), cy + r * sin(a)]); } return o; }
  function rrect(x0, y0, x1, y1, r, n) { return [].concat(arc(x0 + r, y0 + r, r, 180, 270, n), arc(x1 - r, y0 + r, r, 270, 360, n), arc(x1 - r, y1 - r, r, 0, 90, n), arc(x0 + r, y1 - r, r, 90, 180, n)); }
  var pairs = function (a) { var o = []; for (var i = 0; i < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
  var box = function (x, y, w, h) { return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]]; };
  var H_LOOP = pairs(H), ARROW = [[1486, 162], [1721, 162], [1471, 446], [1721, 730], [1486, 730], [1236, 446]], ARROW_C = world(1478, 446, 1.4);
  function resample(loop, step, open) {
    var p = open ? loop : loop.concat([loop[0]]), s = [0], i; for (i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    var X = p.map(function (q) { return q[0]; }), Y = p.map(function (q) { return q[1]; }), L = s[s.length - 1], n = max(4, floor(L / step)), o = [];
    for (i = 0; i <= n; i++) o.push([interp(L * i / n, s, X), interp(L * i / n, s, Y)]);
    return o;
  }

  // ---------- jalur sapuan cahaya: Catmull-Rom berwaktu, lalu menelusuri garis logo ----------
  var ring = function (loop, d) { return resample(loop, 8).map(function (p) { return world(p[0], p[1], d); }); };
  function from(loop, score) { // mulai dari titik dengan nilai terkecil
    var p = loop.slice(0, -1), k = 0, best = 1e9; p.forEach(function (q, i) { var v = score(q); if (v < best) { best = v; k = i; } });
    p = p.slice(k).concat(p.slice(0, k)); return p.concat([p[0]]);
  }
  function soften(loop) {
    var p = loop.slice(0, -1), n = p.length, k = [], sum = 0, i; for (i = 0; i < 9; i++) { k[i] = exp(-pow(-2 + i / 2, 2)); sum += k[i]; }
    var o = p.map(function (_, j) { var q = [0, 0, 0]; for (i = 0; i < 9; i++) for (var c = 0; c < 3; c++) q[c] += k[i] / sum * p[(j - i + 4 + n) % n][c]; return q; });
    return o.concat([o[0]]);
  }
  var FR = ring(rrect(1161, 83, 1918, 809, 76, 10), 1.25), HR = ring(H_LOOP, 1.2);
  var top = max.apply(0, FR.map(function (p) { return p[1]; })), right = max.apply(0, HR.map(function (p) { return p[0]; }));
  var F1 = soften(from(FR, function (p) { return Math.abs(p[0] - 3.2) + 5 * Math.abs(p[1] - top); })), H1 = soften(from(HR, function (p) { return Math.abs(p[1] - .4) + 5 * Math.abs(p[0] - right); }));
  if (H1[8][1] < H1[0][1]) H1.reverse();
  function route(keys, a, b, trace) { // kunci: [detik, x, y, z] dengan sumbu Blender (z ke atas, -y ke penonton)
    var T = keys.map(function (k) { return k[0]; }), P = keys.map(function (k) { return TALL ? [k[1] * .66, k[3] * 1.75 - 2.5, -k[2]] : [k[1], k[3], -k[2]]; });
    T.push(a); P.push(trace[0]);
    var n = T.length, m = P.map(function (p, i) {
      return p.map(function (_, c) {
        if (i === 0) return (P[1][c] - P[0][c]) / (T[1] - T[0]);
        if (i === n - 1) return (trace[3][c] - trace[0][c]) / 3 * (trace.length - 1) / (b - a);
        var h = T[i] - T[i - 1], g = T[i + 1] - T[i]; return (h * h * P[i + 1][c] + (g * g - h * h) * P[i][c] - g * g * P[i - 1][c]) / (h * g * (h + g));
      });
    });
    return function (t) {
      if (t >= a) { var s = clamp((t - a) / (b - a)) * (trace.length - 1), j = min(trace.length - 2, floor(s)), k = s - j; return [0, 1, 2].map(function (c) { return mix(trace[j][c], trace[j + 1][c], k); }); }
      var i = 0; while (i < n - 2 && t >= T[i + 1]) i++;
      var h = T[i + 1] - T[i], x = clamp((t - T[i]) / h), x2 = x * x, x3 = x2 * x;
      return [0, 1, 2].map(function (c) { return (2 * x3 - 3 * x2 + 1) * P[i][c] + (x3 - 2 * x2 + x) * h * m[i][c] + (3 * x2 - 2 * x3) * P[i + 1][c] + (x3 - x2) * h * m[i + 1][c]; });
    };
  }
  var GOLD = [1, .68, .16], WHITE = [.8, .9, 1];
  var goldRoute = route([[.75, -1, -1, 3], [1.1, 6, -5, 8], [1.45, 14, -1, 4], [1.85, 8, 6, -4], [2.3, -10, -2, -3], [2.75, -12.5, -8, 6], [3.15, -5, -6, 9.6]], 3.5, 4.7, F1);
  var whiteRoute = route([[.9, 1, 0, 3], [1.25, -7, -5, -1], [1.65, -14, 0, 4], [2.05, -6, 5, 10.5], [2.5, 7, -4, 8.5], [2.95, 10.5, -7, 1.5], [3.3, 4.5, -5, -3]], 3.6, 4.75, H1);
  var STROKES = [[goldRoute, 1, .75, 4.7, .46, .74], [whiteRoute, 0, .9, 4.75, .46, .68]];

  // ---------- pecahan cahaya yang menyusun garis logo, dan tetesan ----------
  var FRAGS = [], DROPS = [];
  (function () {
    var shapes = [[H_LOOP, WHITE, [0, 1.17]], [rrect(1116, 38, 1963, 854, 112, 10), GOLD, [0, 1.2]], [rrect(1206, 128, 1873, 764, 40, 10), GOLD, [1.2]], [ARROW, GOLD, [.46, 1.5]], [rrect(1750, 686, 1846, 730, 21.9, 4), GOLD, [.9]]];
    CHIPS.forEach(function (c) { var d = .3 + (361 - c[0]) * .001; shapes.push([box(c[0], c[1], c[2], c[3]), c[4] ? GOLD : WHITE, [d, d + min(c[2], c[3]) * .008]]); });
    shapes.forEach(function (s) {
      s[2].forEach(function (d) {
        var pts = resample(s[0], 9).map(function (p) { return world(p[0], p[1], d); }), i = 0;
        while (i < pts.length - 1) {
          var n = 4 + floor(rnd() * 7), seg = pts.slice(i, i + n + 1), gold = s[1] === GOLD, t0 = gold ? uni(1, 2.9) : uni(1.1, 3), c = [0, 0, 0]; i += n;
          seg.forEach(function (p) { for (var k = 0; k < 3; k++) c[k] += p[k] / seg.length; });
          FRAGS.push({ seg: seg.map(function (p) { return sub(p, c); }), c: c, col: s[1], t0: t0, t1: max(t0 + 1.2, uni(3.1, 4.35)), born: (gold ? goldRoute : whiteRoute)(t0), v: [normal(2.6), normal(2.6), normal(2.6)], swirl: [normal(5), normal(5), normal(5)], rot: uni(-5, 5), size: uni(.6, 1.5) });
        }
      });
    });
    STROKES.forEach(function (s) {
      for (var i = 0; i < 150 * (s[3] - s[2]) / 3; i++) {
        var t0 = uni(s[2] + .05, s[3]), p = s[0](t0), q = s[0](t0 + .02), k = uni(.03, .22) / .02;
        DROPS.push({ t0: t0, p: p, v: [(q[0] - p[0]) * k + normal(1.5), (q[1] - p[1]) * k + normal(1.5), (q[2] - p[2]) * k + normal(1.5)], life: uni(.5, 1.5), r: uni(.03, .13) * (rnd() < .33 ? 1.7 : 1), col: s[1] ? GOLD : WHITE, drag: 1.5 });
      }
    });
    for (var i = 0; i < 220; i++) { var a = uni(0, 2 * PI), s = uni(5, 30); DROPS.push({ t0: HIT, p: ARROW_C, v: [cos(a) * s, sin(a) * s, uni(0, 22)], life: uni(.5, 1.7), r: uni(.03, .11), col: rnd() < .75 ? GOLD : WHITE, drag: 2.6 }); }
    for (i = 0; i < 26; i++) { a = uni(0, 2 * PI); s = uni(1, 5); DROPS.push({ t0: STAR, real: 1, p: FR[4], v: [cos(a) * s, sin(a) * s, 1], life: uni(.4, 1), r: uni(.02, .05), col: GOLD, drag: 2.6 }); }
  })();

  // ---------- garis cahaya: tiap ruas = [x0, y0, x1, y1, tebal, r, g, b] ----------
  var LINES = new Float32Array(8 * 9000), lines = 0;
  function put(x0, y0, x1, y1, w, r, g, b) { if (lines >= 9000) return; LINES.set([x0, y0, x1, y1, max(.8, w), min(1, r), min(1, g), min(1, b)], 8 * lines++); }
  function ribbon(s, t) { // sapuan logam cair: ujung tebal, ekor menipis, kilap di tepi
    var a = s[2], b = s[3], fade = 1 - smooth(t, b, b + .28); if (t < a || fade <= 0) return;
    var N = TALL ? 80 : 110, head = min(t, b), L = s[4] * smooth(t, a, a + .3) * (t > b ? fade : 1), P = [], wd = [], tr = [], nx = [], ny = [], i, k;
    for (i = 0; i < N; i++) {
      var x = i / (N - 1), p = project(s[0](max(head - x * L, a))); P.push(p);
      var neck = .5 + .5 * sin(x * 21 - t * 7) * sin(x * 9 + t * 3);
      wd.push(s[5] * p[2] * min(1, x / .05 + .35) * pow(1 - x, .75) * (1 + .28 * sin(x * 23 + t * 9) * x) * (1 - .7 * clamp((x - .3) / .5) * neck) * (.35 + .65 * fade));
    }
    for (i = 0; i < N; i++) { var u = P[max(0, i - 1)], v = P[min(N - 1, i + 1)], dx = v[0] - u[0], dy = v[1] - u[1], l = Math.hypot(dx, dy) + 1e-6; nx.push(-dy / l); ny.push(dx / l); tr.push(sin(Math.atan2(dy, dx) * 2 + t * 3)); }
    var body = s[1] ? [.62, .3, .03] : [.38, .44, .54], hi = s[1] ? [1, .86, .42] : [1, 1, 1];
    [[0, 1, 0], [.1, .62, .55], [.2, .24, 1]].forEach(function (z) {
      for (i = N - 1; i > 0; i--) {
        if (wd[i] < .2) continue; k = (.75 + .25 * tr[i]) * min(1, wd[i]) * fade; var o = wd[i] * z[0] * Math.tanh(2.5 * tr[i]), q = wd[i - 1] * z[0] * Math.tanh(2.5 * tr[i - 1]), c = z[2] === .55 ? .45 : 1 - z[2];
        put(P[i][0] + nx[i] * o, P[i][1] + ny[i] * o, P[i - 1][0] + nx[i - 1] * q, P[i - 1][1] + ny[i - 1] * q, wd[i] * z[1], (body[0] * c + hi[0] * z[2]) * k, (body[1] * c + hi[1] * z[2]) * k, (body[2] * c + hi[2] * z[2]) * k);
      }
    });
  }
  function buildLines(real, t) {
    lines = 0; var gone = 1 - smooth(t, SOLID - .02, SOLID + .42), i, j;
    if (t > .9 && gone > 0) for (i = 0; i < FRAGS.length; i++) {
      var f = FRAGS[i], age = t - f.t0; if (age < 0) continue;
      var e = smooth(t, f.t0 + .15, f.t1), fly = (1 - exp(-1.6 * age)) / 1.6, w = sin(e * PI) * (1 - e), k = .03 + .97 * smooth(e, .45, 1), a = f.rot * pow(1 - e, 1.4), ca = cos(a), sa = sin(a), c = [0, 0, 0];
      for (j = 0; j < 3; j++) c[j] = (f.born[j] + f.v[j] * fly) * (1 - e) + f.c[j] * e + f.swirl[j] * w;
      var br = (.72 + .25 * sin(age * 9 + f.rot * 7) * (1 - e)) * min(1, age / .15) * gone * (1 + exp(-pow((t - f.t1) / .12, 2))), last = null, wide = .17 * (1 - e) * f.size + .075;
      // selagi masih gumpalan kecil cukup satu ruas
      for (j = 0; j < f.seg.length; j += k < .1 ? f.seg.length - 1 : 1) {
        var q = f.seg[j], x = q[0] * k, y = q[1] * k, p = project([c[0] + x * ca - y * sa, c[1] + x * sa + y * ca, c[2] + q[2] * k - x * sa * .6]);
        if (last) put(last[0], last[1], p[0], p[1], wide * p[2], (f.col[0] * .8 + .2 * e) * br, (f.col[1] * .8 + .2 * e) * br, (f.col[2] * .8 + .2 * e) * br); last = p;
      }
    }
    STROKES.forEach(function (s) { ribbon(s, t); });
    DROPS.forEach(function (d) {
      var age = (d.real ? real : t) - d.t0; if (age < 0 || age >= d.life) return;
      var x = age / d.life, s = exp(-d.drag * age), g = (1 - s) / d.drag, p = [d.p[0] + d.v[0] * g, d.p[1] + d.v[1] * g - .6 * age * age, d.p[2] + d.v[2] * g], a = project(p), b = project([p[0] - d.v[0] * s * .02, p[1] - d.v[1] * s * .02, p[2] - d.v[2] * s * .02]), k = .95 * Math.sqrt(1 - x);
      put(a[0], a[1], b[0] + .01, b[1], 2 * d.r * a[2] * pow(1 - x, .6), (d.col[0] * .55 + .45) * k, (d.col[1] * .55 + .45) * k, (d.col[2] * .55 + .45) * k);
    });
  }

  // ---------- kilau keliling bingkai ----------
  var glintPos = (function () {
    var midY = 0, minX = 1e9, k = 0, best = 1e9; FR.forEach(function (p) { midY += p[1] / FR.length; minX = min(minX, p[0]); });
    FR.forEach(function (p, i) { var v = Math.abs(p[1] - midY) - p[0]; if (v < best) { best = v; k = i; } });
    var way = FR.slice(k).concat(FR.slice(1, 5)), s = [0], turn = 0, i; for (i = 1; i < way.length; i++) s.push(s[i - 1] + Math.sqrt(dot(sub(way[i], way[i - 1]), sub(way[i], way[i - 1]))));
    for (i = 0; i < way.length; i++) if (way[i][0] <= minX + .02) { turn = s[i]; break; }
    var rest = s[s.length - 1] - turn, T1 = (GLINT[1] - GLINT[0]) * turn / (turn + 2.4 * rest), T2 = GLINT[1] - GLINT[0] - T1, C = [0, 1, 2].map(function (c) { return way.map(function (p) { return p[c]; }); });
    return function (t) { var a = max(0, min(t - GLINT[0], T1 + T2)), q = a < T1 ? turn * a / T1 : turn + rest * (1 - pow(1 - (a - T1) / T2, 2.4)); return C.map(function (c) { return interp(q, s, c); }); };
  })();

  // ---------- teks: kanvas 2D, ditempel di bidang logo ----------
  var TX = 20, TY = 930, TW = 1980, TH = 680, TS = .75, text = document.createElement('canvas'), pen = text.getContext('2d'), titleArt, tagArt;
  text.width = TW * TS; text.height = TH * TS;
  function art(groups, paint) {
    var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = text.width; c.height = text.height; g.setTransform(TS, 0, 0, TS, -TX * TS, -TY * TS);
    groups.forEach(function (loops) { g.beginPath(); loops.forEach(function (l) { for (var i = 0; i < l.length; i += 2) g[i ? 'lineTo' : 'moveTo'](l[i], l[i + 1]); g.closePath(); }); paint(g); });
    return c;
  }
  titleArt = art(JUDUL, function (g) { // tepi miring: garis dalam lebih gelap di bawah, lebih terang di atas
    var f = g.createLinearGradient(0, 960, 0, 1290); f.addColorStop(0, '#f7f7f7'); f.addColorStop(1, '#e4e4e6'); g.save(); g.clip('evenodd'); g.fillStyle = f; g.fill('evenodd');
    f = g.createLinearGradient(0, 960, 0, 1290); f.addColorStop(0, '#ffffff'); f.addColorStop(.5, '#d2d2d6'); f.addColorStop(1, '#aeaeb4'); g.strokeStyle = f; g.lineWidth = 12; g.lineJoin = 'miter'; g.stroke(); g.restore();
  });
  tagArt = art(SLOGAN, function (g) { g.fillStyle = '#ededef'; g.fill('evenodd'); });
  var TAG_BOX = [], EDGE;
  SLOGAN.map(function (loops) { var x0 = 1e9, x1 = -1e9; loops.forEach(function (l) { for (var i = 0; i < l.length; i += 2) { x0 = min(x0, l[i]); x1 = max(x1, l[i]); } }); return [x0, x1]; })
    .sort(function (a, b) { return a[0] - b[0]; }).forEach(function (b) { var c = TAG_BOX[TAG_BOX.length - 1]; if (c && b[0] < c[1] - 5) { c[0] = min(b[0], c[0]); c[1] = max(b[1], c[1]); } else TAG_BOX.push(b); });
  EDGE = [TAG_BOX[0][0] - 12]; TAG_BOX.forEach(function (b, i) { EDGE.push(i < TAG_BOX.length - 1 ? (b[1] + TAG_BOX[i + 1][0]) / 2 : b[1] + 12); });
  var STROKE = [ // sumbu garis tiap huruf judul dan tundanya
    [[[107, 1262], [107, 990]], 0], [[[252, 990], [252, 1262]], .06], [[[107, 1126], [252, 1126]], .24], [[[399, 990], [399, 1262]], .1], [[[541, 1262], [541, 990]], .03], [[[690, 986], [583, 1124], [692, 1266]], .14], [[[818, 1262], [818, 990]], .18],
    [[[955, 1264], [955, 990]], .05], [[[925, 1020], [1047, 1192], [1172, 1020]], .12], [[[1142, 990], [1142, 1264]], .2], [arc(1371, 1131.5, 105.5, 130, 496, 60), .02],
    [[[1611, 1264], [1611, 1026], [1684, 1026]].concat(arc(1684, 1085.5, 59.5, -90, 90, 24), [[1625, 1145]]), .08], [[[1665, 1136], [1765, 1266]], .26], [[[1893, 1262], [1893, 990]], .15]
  ].map(function (s) { return [resample(s[0], 6, true), s[1]]; });
  function titleDraw(t, d) { var x = clamp((t - TITLE[0] - d * 2) / (TITLE[1] - TITLE[0] - d * 2)), y = clamp((t - TITLE_OUT[0] - (.3 - d) * .8) / (TITLE_OUT[1] - TITLE_OUT[0] - .24)); return (1 - pow(1 - x, 2.4)) * (1 - pow(y, 2.6)); }
  var still = false; // teks lengkap tidak perlu digambar ulang
  function drawText(t) {
    var whole = t > DONE + .05 && t < TAG_OUT[0] - .05; if (whole && still) return false; still = whole;
    pen.setTransform(1, 0, 0, 1, 0, 0); pen.globalCompositeOperation = 'source-over'; pen.globalAlpha = 1; pen.clearRect(0, 0, text.width, text.height); pen.setTransform(TS, 0, 0, TS, -TX * TS, -TY * TS);
    pen.lineCap = pen.lineJoin = 'round'; pen.strokeStyle = pen.fillStyle = '#fff'; pen.lineWidth = 76; var done = 1;
    STROKE.forEach(function (s) {
      var p = titleDraw(t, s[1]), n = p * (s[0].length - 1), k = floor(n), q = s[0]; done = min(done, p); if (p <= 0) return;
      pen.beginPath(); pen.moveTo(q[0][0], q[0][1]); for (var i = 1; i <= k; i++) pen.lineTo(q[i][0], q[i][1]); if (k < q.length - 1) pen.lineTo(mix(q[k][0], q[k + 1][0], n - k) + .01, mix(q[k][1], q[k + 1][1], n - k)); pen.stroke();
    });
    pen.globalAlpha = smooth(done, .985, 1); if (pen.globalAlpha) pen.fillRect(TX, TY, TW, TH); pen.globalAlpha = 1;
    pen.globalCompositeOperation = 'source-in'; pen.drawImage(titleArt, TX, TY, TW, TH); pen.globalCompositeOperation = 'source-over';
    var b = smooth(t, BAR[0], BAR[1]) * (1 - smooth(t, BAR_OUT[0], BAR_OUT[1])), h = 210 * b, y = 1353;
    if (b > 0) { // garis emas tumbuh dari tengah
      var f = pen.createLinearGradient(0, y - 31, 0, y + 31); f.addColorStop(0, '#ffd75a'); f.addColorStop(.25, '#f0ac18'); f.addColorStop(.7, '#d08a10'); f.addColorStop(1, '#a86208');
      pen.strokeStyle = f; pen.lineWidth = 62 * min(1, b * 6); pen.beginPath(); pen.moveTo(982 - h, y); pen.lineTo(982 + h + .01, y); pen.stroke();
    }
    var n = TAG_BOX.length - 1, a0 = TAG[1] - TAG[0] - .55, a1 = TAG_OUT[1] - TAG_OUT[0] - .45;
    for (var i = 0; i <= n; i++) {
      var s0 = TAG[0] + i / n * a0, s1 = TAG_OUT[0] + i / n * a1, x = smooth(t, s0 - .1, s0 + .55), o = smooth(t, s1, s1 + .45), k = x * (1 - o); if (k <= 0) continue;
      pen.globalAlpha = k; pen.drawImage(tagArt, (EDGE[i] - TX) * TS, 450 * TS, (EDGE[i + 1] - EDGE[i]) * TS, 220 * TS, EDGE[i], TY + 450 + (i % 2 ? 1 : -1) * (1 - x - o) * 62, EDGE[i + 1] - EDGE[i], 220);
    }
    pen.globalAlpha = 1; return true;
  }

  // ---------- benda 3D: [posisi, normal, bahan, tinggi 0..1], koordinat terhadap pusat benda ----------
  var MESH = [], PARTS = [];
  function inset(loop, d) { // geser tepi ke dalam bahan
    var n = loop.length, area = 0; loop.forEach(function (p, i) { var q = loop[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }); var s = area > 0 ? d : -d;
    return loop.map(function (p, i) { var a = loop[(i + n - 1) % n], b = loop[(i + 1) % n], e = norm2(p[0] - a[0], p[1] - a[1]), f = norm2(b[0] - p[0], b[1] - p[1]), k = max(.35, 1 + e[0] * f[0] + e[1] * f[1]); return [p[0] - (e[1] + f[1]) * s / k, p[1] + (e[0] + f[0]) * s / k]; });
  }
  function norm2(x, y) { var l = Math.hypot(x, y) || 1; return [x / l, y / l]; }
  function ears(loop) { // segitiga penutup muka
    var idx = loop.map(function (_, i) { return i; }), out = [], area = 0, n = loop.length, guard = 0;
    var turn = function (a, b, c) { return (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); };
    loop.forEach(function (p, i) { var q = loop[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; }); if (area < 0) idx.reverse();
    while (idx.length > 2 && guard++ < 5000) for (var i = 0; i < idx.length; i++) {
      var m = idx.length, ia = idx[(i + m - 1) % m], ib = idx[i], ic = idx[(i + 1) % m], a = loop[ia], b = loop[ib], c = loop[ic]; if (turn(a, b, c) < 0) continue;
      if (idx.some(function (k) { if (k === ia || k === ib || k === ic) return false; var p = loop[k]; return turn(a, b, p) > 0 && turn(b, c, p) > 0 && turn(c, a, p) > 0; })) continue;
      out.push([ia, ib, ic]); idx.splice(i, 1); break;
    }
    return out;
  }
  function solid(loops, mat, z, depth, bevel, round, move) {
    var xs = loops[0].map(function (p) { return p[0]; }), ys = loops[0].map(function (p) { return p[1]; }), x0 = min.apply(0, xs), x1 = max.apply(0, xs), y0 = min.apply(0, ys), y1 = max.apply(0, ys), ox = (x0 + x1) / 2, oy = (y0 + y1) / 2, first = MESH.length / 8;
    var vert = function (p, h, n) { MESH.push((p[0] - ox) * U, (oy - p[1]) * U, (h - depth / 2) * U, n[0], n[1], n[2], mat, (y1 - p[1]) / (y1 - y0)); };
    var steps = round ? round + 1 : 1, rows = loops.map(function (loop, hole) {
      var r = [[loop, 0, 0]], i; for (i = 0; i <= steps; i++) { var a = i / steps * PI / 2; r.push([inset(loop, (hole ? -1 : 1) * bevel * (round ? 1 - cos(a) : i)), depth - bevel + bevel * (round ? sin(a) : i), a]); }
      return r;
    });
    rows.forEach(function (r, hole) {
      var loop = loops[hole], n = loop.length, area = 0; loop.forEach(function (p, i) { var q = loop[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; });
      var flip = (area > 0 ? 1 : -1) * (hole ? -1 : 1), en = loop.map(function (p, i) { var q = loop[(i + 1) % n], e = norm2(q[0] - p[0], q[1] - p[1]); return [e[1] * flip, e[0] * flip]; });
      for (var k = 0; k < r.length - 1; k++) for (var i = 0; i < n; i++) {
        var j = (i + 1) % n, A = r[k], B = r[k + 1], na = en[i], nb = en[i], ta = k ? A[2] : 0, tb = k ? B[2] : 0;
        if (round) { na = norm2(en[i][0] + en[(i + n - 1) % n][0], en[i][1] + en[(i + n - 1) % n][1]); nb = norm2(en[i][0] + en[j][0], en[i][1] + en[j][1]); } else if (k) ta = tb = PI / 4;
        var N = function (e, a) { return [e[0] * cos(a), e[1] * cos(a), sin(a)]; };
        vert(A[0][i], A[1], N(na, ta)); vert(A[0][j], A[1], N(nb, ta)); vert(B[0][j], B[1], N(nb, tb)); vert(A[0][i], A[1], N(na, ta)); vert(B[0][j], B[1], N(nb, tb)); vert(B[0][i], B[1], N(na, tb));
      }
    });
    var cap = rows.map(function (r) { return r[r.length - 1][0]; }), up = [0, 0, 1];
    if (cap[1]) cap[0].forEach(function (p, i) { var j = (i + 1) % cap[0].length; [p, cap[0][j], cap[1][j], p, cap[1][j], cap[1][i]].forEach(function (q) { vert(q, depth, up); }); });
    else ears(loops[0]).forEach(function (t) { t.forEach(function (i) { vert(cap[0][i], depth, up); }); });
    PARTS.push({ first: first, count: MESH.length / 8 - first, at: world(ox, oy, (z + depth / 2) * U), move: move });
  }
  var FLASH_G = [1, .62, .12], FLASH_W = [.9, .95, 1], HC = [(692.25 - CX) * U, (CY - 476.6) * U, .58], NONE = [0, 0, 0];
  var flash = function (b, t0, decay, power, tint) { var k = pow(max(0, 1 - max(0, b - t0) / decay), 2.2) * power; return [tint[0] * k, tint[1] * k, tint[2] * k]; };
  var withH = function (t, at) { var a = hTilt(t), x = at[0] - HC[0], z = at[2] - HC[2]; return [x * cos(a) + z * sin(a) - x, 0, z * cos(a) - x * sin(a) - z]; };
  // move(t, b, at) -> null (belum tampak) atau [geser, putar, skala, pijar]
  solid([H_LOOP], 0, 0, 117, 9, 0, function (t, b, at) { return b < SOLID ? null : [withH(t, at), [0, hTilt(t), 0], 1, flash(b, SOLID, .8, 2.2, FLASH_W)]; });
  var inBox = function (glow) { return function (t, b) { return b < SOLID ? null : [boxShift(t), NONE, 1, glow ? flash(b, SOLID, .8, 1.8, FLASH_G) : NONE]; }; };
  solid([rrect(1116, 38, 1963, 854, 112, 14), rrect(1206, 128, 1873, 764, 40, 14)], 2, 0, 120, 22, 5, inBox(1));
  solid([rrect(1195, 117, 1884, 775, 50, 10), rrect(1208, 130, 1871, 762, 38, 10)], 2, 95, 30, 6, 2, inBox(1));
  solid([rrect(1150, 72, 1928, 822, 70, 6)], 4, 10, 45, 2, 0, inBox(0));
  solid([ARROW], 3, 46, 104, 13, 0, function (t, b) {
    if (t < PULL[0] + .1) return null; var p = t < T_HIT ? arrowPose(t) : [boxShift(t), NONE], k = pow(max(0, 1 - Math.abs(b - HIT) / .5), 2.2) * .5; return [p[0], p[1], 1, [k + .18, .62 * k + .1, .12 * k + .0036]];
  });
  solid([rrect(1750, 686, 1846, 730, 21.9, 6)], 1, 42, 46, 8, 3, function (t, b) { if (b < HIT + .16) return null; var s = boxShift(t); return [[s[0], s[1], s[2] + 5 * pow(1 - clamp((b - HIT - .16) / .34), 3)], NONE, 1, flash(b, HIT + .16, .5, 2, FLASH_G)]; });
  CHIPS.forEach(function (c) { // serpihan berjatuhan ke tempatnya sambil berputar
    var side = min(c[2], c[3]), t1 = 4.45 + .6 * (1 - (c[0] - 38) / 320) + uni(0, .12), away = [uni(-9, -3), uni(-6, 7), uni(4, 22)], spin = [0, 0, 0].map(function () { return uni(2.5, 6) * (rnd() < .5 ? -1 : 1); });
    solid([box(c[0], c[1], c[2], c[3])], c[4] ? 1 : 0, 20 + (361 - c[0]) * .1, side * .8, side * .15, 0, function (t, b, at) {
      if (b < t1 - .75) return null; var x = clamp((b - t1 + .75) / .75), a = pow(1 - x, 2.4), r = pow(1 - x, 1.8), h = withH(t, at);
      return [[h[0] + away[0] * a, h[1] + away[1] * a, h[2] + away[2] * a], [spin[0] * r, spin[1] * r + hTilt(t), spin[2] * r], pow(min(1, x * 2.5), .6), flash(b, t1 - .75, .7, .6, c[4] ? FLASH_G : FLASH_W)];
    });
  });
  function turn(r) { // Rz * Ry * Rx, urutan kolom
    var a = cos(r[0]), b = sin(r[0]), c = cos(r[1]), d = sin(r[1]), e = cos(r[2]), f = sin(r[2]);
    return [e * c, f * c, -d, e * d * b - f * a, f * d * b + e * a, c * b, e * d * a + f * b, f * d * a - e * b, c * a];
  }
  // Lampu studio: [pusat, sasaran, lebar, tinggi, daya]
  var LAMPS = [[[-9, 16, 12], [0, 3, 0], 16, 6, 1500], [[14, 7, 10], [4, 3, 0], 5, 9, 400], [[0, 5, 26], [0, 3, 0], 20, 8, 1040], [[0, -1, 20], [0, -5, 0], 22, 5, 900], [[3, 13, 9], [12, -2, -11], 9, 7, 5200], [[-7, 1, 8], [12, -2, -11], 4, 12, 3200]];

  // ---------- gerusan: kotak kecil yang lepas dan hanyut ke kiri ----------
  var CELLS = (function () {
    var r = random(5), size = .24, nx = 87, ny = 39, X = -10.32, Y = -1.08, group = {}, out = [], big = {}, i, j;
    for (i = 0; i < nx; i++) for (j = 0; j < ny; j++) { var id = (i >> 1) + ',' + (j >> 1); if (big[id] === undefined) big[id] = r() < .45; var k = big[id] ? id : i + ';' + j; (group[k] = group[k] || []).push([X + i * size, Y + j * size]); }
    var g = function (s) { return s * Math.sqrt(-2 * Math.log(1 - r())) * cos(2 * PI * r()); };
    Object.keys(group).forEach(function (k) {
      var c = group[k], mx = 0, my = 0; c.forEach(function (p) { mx += (p[0] + size / 2) / c.length; my += (p[1] + size / 2) / c.length; });
      var d = [mx, my, interp(mx, ERODE[0], ERODE[1]) + .1 * sin(my * 1.9 + mx * .8) + .06 * sin(my * 4.3 - mx) + pow(r(), 2) * .22, .5 + .35 * r(), 5 + 6 * r(), .5 + g(1), .2 + .5 * r(), my * .7 + r(), g(3.2)];
      c.forEach(function (p) { [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]].forEach(function (q) { out.push(p[0] + q[0] * size, p[1] + q[1] * size); out.push.apply(out, d); }); });
    });
    return { data: new Float32Array(out), box: [X, Y, X + nx * size, Y + ny * size] };
  })();

  // ---------- WebGL ----------
  var cv = document.createElement('canvas'), g = cv.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'high-performance' });
  if (!g) throw new Error('WebGL2 tidak tersedia');
  var HEAD = '#version 300 es\nprecision highp float;precision highp int;\n';
  function program(vs, fs) {
    var o = g.createProgram(), loc = {}; [[g.VERTEX_SHADER, vs], [g.FRAGMENT_SHADER, fs]].forEach(function (z) { var s = g.createShader(z[0]); g.shaderSource(s, HEAD + z[1]); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(s)); g.attachShader(o, s); });
    g.linkProgram(o); if (!g.getProgramParameter(o, g.LINK_STATUS)) throw new Error(g.getProgramInfoLog(o) || 'program');
    var at = function (n) { return n in loc ? loc[n] : (loc[n] = g.getUniformLocation(o, n)); };
    return { use: function () { g.useProgram(o); return this; }, f: function (n, a, b, c, d) { var l = at(n); if (Array.isArray(a)) g['uniform' + a.length + 'fv'](l, a); else if (d !== undefined) g.uniform4f(l, a, b, c, d); else if (c !== undefined) g.uniform3f(l, a, b, c); else if (b !== undefined) g.uniform2f(l, a, b); else g.uniform1f(l, a); return this; }, arr: function (n, size, v) { g['uniform' + size + 'fv'](at(n), v); return this; }, mat: function (n, v) { g.uniformMatrix3fv(at(n), false, v); return this; }, tex: function (n, i, t) { g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t); g.uniform1i(at(n), i); return this; } };
  }
  function buffer(data, sizes, step) { // -> VAO
    var v = g.createVertexArray(), b = g.createBuffer(), total = sizes.reduce(function (a, c) { return a + c; }, 0), at = 0; g.bindVertexArray(v); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, data, step ? g.DYNAMIC_DRAW : g.STATIC_DRAW);
    sizes.forEach(function (s, i) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, s, g.FLOAT, false, total * 4, at * 4); if (step) g.vertexAttribDivisor(i, 1); at += s; });
    g.bindVertexArray(null); return { v: v, b: b };
  }
  var CAM = 'uniform vec3 cp,cr,cu,cf;uniform vec2 zoom;vec4 see(vec3 p){vec3 q=p-cp;float z=max(dot(q,cf),.5);return vec4(dot(q,cr)*zoom.x,dot(q,cu)*zoom.y,(z*210.-4000.)/190.,z);}';
  var FULL = 'out vec2 v;void main(){v=vec2(gl_VertexID&1,gl_VertexID>>1)*2.;gl_Position=vec4(v*2.-1.,0,1);}';

  var pLine = program('layout(location=0) in vec4 a;layout(location=1) in vec4 b;uniform vec2 res;out vec2 p;flat out float len,rad;flat out vec3 col;' +
    'void main(){vec2 d=a.zw-a.xy;len=length(d);d=len>.001?d/len:vec2(1,0);rad=b.x*.5;vec2 c=vec2(gl_VertexID&1,gl_VertexID>>1);p=vec2(mix(-rad-1.,len+rad+1.,c.x),(c.y*2.-1.)*(rad+1.));vec2 q=a.xy+d*p.x+vec2(-d.y,d.x)*p.y;col=b.yzw;gl_Position=vec4(q.x/res.x*2.-1.,1.-q.y/res.y*2.,0,1);}',
    'in vec2 p;flat in float len,rad;flat in vec3 col;out vec4 o;void main(){float d=length(vec2(p.x-clamp(p.x,0.,len),p.y));o=vec4(col*clamp(rad-d+.5,0.,1.),1);}');

  // Bahan logo: pantulan kotak lampu studio dihitung langsung (tanpa gambar lingkungan)
  var pSolid = program(CAM + 'layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec2 m;uniform mat3 rot;uniform vec3 at;uniform float size;out vec3 wp,wn;out vec2 mt;void main(){wp=rot*p*size+at;wn=rot*n;mt=m;gl_Position=see(wp);}',
    'in vec3 wp,wn;in vec2 mt;uniform vec3 cp,glow;uniform vec3 lc[6],ln[6],lu[6],lv[6];uniform vec3 ls[6];uniform float boxOnly;uniform vec4 spot;out vec4 o;' +
    'vec3 ramp(float y,vec3 a,vec3 b,vec3 c,vec3 d,vec4 k){return y<k.x?mix(a,b,y/k.x):y<k.y?b:y<k.z?mix(b,c,(y-k.y)/(k.z-k.y)):mix(c,d,(y-k.z)/(1.-k.z));}' +
    'void main(){vec3 n=normalize(wn),v=normalize(cp-wp),r=reflect(-v,n);float y=mt.y,metal=0.,ro=.32,coat=.3;vec3 base=vec3(.89,.89,.9);int m=int(mt.x+.5);' +
    'if(m==1){base=ramp(y,vec3(1,.6,.012),vec3(1,.44,.004),vec3(1,.6,.012),vec3(1,.74,.13),vec4(.25,.5,.55,1));metal=.75;ro=.27;coat=0.;}' +
    'if(m==2){vec3 D=vec3(.88,.34,.003),A=vec3(.7,.22,.002),G=vec3(1,.44,.004);base=y<.12?mix(D,A,y/.12):y<.32?mix(A,D,(y-.12)/.2):y<.5?mix(D,G,(y-.32)/.18):y<.72?mix(G,D,(y-.5)/.22):y<.82?mix(D,A,(y-.72)/.1):mix(A,G,(y-.82)/.18);base*=vec3(.86,.74,1);metal=.95;ro=.2;coat=0.;}' +
    'if(m==3){base=ramp(y,vec3(1,.5,.006),vec3(1,.56,.01),vec3(1,.7,.03),vec3(1,.82,.22),vec4(.48,.48,.53,1));metal=.5;ro=.24;coat=.5;}' +
    'if(m==4){base=vec3(.0015);ro=.4;coat=-.9;}' +
    'vec3 amb=vec3(.4,.388,.372),dif=amb,ref=amb;for(int i=0;i<6;i++){if(ls[i].z<=0.||(i>3&&boxOnly<.5))continue;vec3 L=lc[i]-wp;float d2=dot(L,L),d=sqrt(d2);L/=d;float cs=max(dot(-L,ln[i]),0.),P=ls[i].z;' +
    'dif+=P*cs*max(dot(n,L),0.)/(9.87*d2);float k=dot(lc[i]-wp,ln[i])/min(dot(r,ln[i]),-.001);if(k>0.){vec3 h=wp+r*k-lc[i];vec2 e=ls[i].xy*.5,q=abs(vec2(dot(h,lu[i]),dot(h,lv[i])));float s=ro*ro*k*1.6+.05;vec2 c=(1.-smoothstep(e-s,e+s,q))*min(vec2(1),e/s);ref+=P/(3.1416*ls[i].x*ls[i].y)*c.x*c.y;}}' +
    'if(spot.w>0.){vec3 L=spot.xyz-wp;float d2=dot(L,L);L/=sqrt(d2);dif+=spot.w*max(dot(n,L),0.)/(39.5*d2);ref+=spot.w*pow(max(dot(r,L),0.),40.)/(4.*d2);}' +
    'float fr=pow(1.-clamp(dot(n,v),0.,1.),5.);vec3 c=mix(base*dif+(.04+.96*fr)*(1.+coat)*ref*(1.-ro*.6),mix(base,vec3(1),fr)*ref,metal)+glow;o=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1);}');
  var pText = program(CAM + 'uniform vec4 area;out vec2 v;void main(){v=vec2(gl_VertexID&1,gl_VertexID>>1);gl_Position=see(vec3(mix(area.xy,area.zw,v),.4));}', 'in vec2 v;uniform sampler2D t;out vec4 o;void main(){o=texture(t,vec2(v.x,1.-v.y));}');
  var pErode = program(CAM + 'layout(location=0) in vec2 c;layout(location=1) in vec4 a;layout(location=2) in vec4 b;layout(location=3) in float s;uniform float t;out vec2 v;' +
    'void main(){vec4 h=see(vec3(c,1.2));v=h.xy/h.w*.5+.5;float q=clamp((t-a.z)/a.w,0.,1.),go=pow(q,1.6),k=pow(1.-q,.75),w=s*go;vec2 e=(c-a.xy)*k,m=a.xy+vec2(-b.x*go,b.y*go+b.z*sin(b.w+q*5.)*q);vec2 p=q>0.?m+vec2(e.x*cos(w)-e.y*sin(w),e.x*sin(w)+e.y*cos(w)):c;gl_Position=q<1.?see(vec3(p,1.2)):vec4(2,2,0,1);gl_Position.z=0.;}',
    'in vec2 v;uniform sampler2D l;out vec4 o;void main(){o=texture(l,v);}');
  var pBright = program(FULL, 'in vec2 v;uniform sampler2D a,b;uniform float k,mode;out vec4 o;void main(){vec3 l=texture(b,v).rgb;float m=clamp(max(l.r,max(l.g,l.b))-.45,0.,1.);o=vec4(mode>.5?l*min(1.,m*2.):texture(a,v).rgb+l*m*k,1);}');
  var pBlur = program(FULL, 'in vec2 v;uniform sampler2D a;uniform vec2 d;uniform float s,lod;out vec4 o;void main(){vec3 c=vec3(0);float w=0.;for(int i=-8;i<=8;i++){float x=float(i)*max(1.,s/3.2),k=exp(-x*x/(2.*s*s));c+=textureLod(a,v+d*x,lod).rgb*k;w+=k;}o=vec4(c/w,1);}');
  var pRays = program(FULL, 'in vec2 v;uniform sampler2D a;uniform vec2 c;uniform float s;out vec4 o;void main(){vec2 q=(v+s*c)/(1.+s);o=vec4(.5*texture(a,v).rgb+.52*texture(a,q).rgb,1);}');
  // Tinta: waktu "termakan" tiap piksel, diadveksi lewat medan pusaran; dihitung sekali di awal. RG = waktu, B = kelembutan tepi
  var pInk = program(FULL, 'in vec2 v;uniform sampler2D flow,fine;uniform vec4 blob[8];uniform vec4 dots[150];uniform vec4 cut;out vec4 o;' +
    'void main(){vec2 p=(cut.z>.5?vec2((1.-v.y)*cut.x,1.-v.x*cut.y-(1.-cut.y)*.5):vec2(v.x*cut.x+(1.-cut.x)*.5,(1.-v.y)*cut.y+(1.-cut.y)*.5))*vec2(16,9),w=p;for(int i=0;i<16;i++)w+=texture(flow,w/vec2(16,9)).xy*.75;vec2 f=texture(fine,p/vec2(16,9)).xy;float t=9.;' +
    'for(int i=0;i<8;i++)t=min(t,blob[i].z+length(w-blob[i].xy)/blob[i].w);for(int i=0;i<150;i++){float d=length(w*.3+p*.7-dots[i].xy)*(1.+.1*f.x);t=min(t,dots[i].z+pow(d/dots[i].w,1.5)*1.3+.05);}t+=.012*f.x;vec2 c=vec2((p.x-8.1)/1.6,p.y-3.4);t+=.35*exp(-dot(c,c)/2.2);' +
    't=pow(clamp((t-.06)/1.62,0.,1.),.9)*255.;o=vec4(floor(t)/255.,fract(t),pow(clamp(f.y,0.,1.4),1.5)*.6,1);}');
  var pFinal = program(FULL, 'in vec2 v;uniform sampler2D light,logo,b1,b2,b3,ray,ink;uniform vec2 res,c,shake;uniform float M,solid,burst,age,inkT,fade,white,tall;uniform vec4 star,cling;uniform float seed;out vec4 o;' +
    'float arm(float a,float x,float L,float w){float q=clamp(1.-a/L,0.,1.)*step(0.,a);return 1.9*pow(q,.7)*exp(-pow(abs(x)/(w*2.*q+1e-4),1.3));}' +
    'void main(){vec2 uv=v-shake/res*vec2(1,-1);vec4 l=texture(logo,uv);vec3 i=texture(light,uv).rgb+1.55*(.5*texture(b1,uv).rgb+.32*texture(b2,uv).rgb+.3*texture(b3,uv).rgb);vec2 p=vec2(uv.x,1.-uv.y)*res;i=i*(1.-l.a*solid*.85)+l.rgb;' +
    'if(burst>0.){vec3 r=texture(ray,uv).rgb;r.g*=.72+.28*clamp(r.b/(r.r+1e-4),0.,1.);i+=r*1.15*burst*(1.-.86*l.a);float s=.35+.65*exp(-pow(abs(p.x-c.x)/(M*.45),2.));i+=(exp(-abs(p.y-c.y+M*.017)/(M*.00124))*vec3(.05,.55,.48)*.55+exp(-abs(p.y-c.y-M*.0085)/(M*.00124))*vec3(.75,.28,.08)*.45)*s*burst;}' +
    'if(age>=0.&&age<.7){float r=length(p-c)/M,R=.62*(1.-exp(-age*3.6));i+=exp(-pow(r/.16,2.))*1.5*exp(-age/.06)*vec3(1,.9,.62)+exp(-pow(abs(r-R)/(.004+.012*age),2.))*.34*pow(1.-age/.7,2.)*vec3(1,.78,.4);}' +
    'if(star.z>0.){vec2 d=(p-star.xy)/M,q=vec2(d.x+d.y,d.x-d.y)*.707;float r=length(d),z=star.w;i+=(exp(-pow(r/.006,2.))*1.5+.3*exp(-r/(.03*z))+exp(-abs(d.x)/.0011-abs(d.y)/(.055*z))+.75*exp(-abs(d.y)/.0009-abs(d.x)/(.045*z))+.4*(exp(-abs(q.x)/.001-abs(q.y)/(.016*z))+exp(-abs(q.y)/.001-abs(q.x)/(.016*z))))*star.z*vec3(1,.93,.74);}' +
    'if(cling.z>0.){vec2 d=(p-cling.xy)/M;float r=length(d),k=cling.z,s=.35+.65*k,e=clamp(min(min(p.y,res.y-p.y),min(p.x,res.x-p.x))/(.05*M),0.,1.),a=2.*exp(-pow(r/.02,2.))+.75*exp(-pow(r/.055,2.))+.22*exp(-pow(r/.11,2.))*e;' +
    'a+=arm(-d.x,d.y,min(.3,.85*cling.x/M)*s,.003)+arm(d.x,d.y,min(.3,.85*(res.x-cling.x)/M)*s,.003)+arm(-d.y,d.x,min(.17,.85*cling.y/M)*s,.0032)+arm(d.y,d.x,min(.26,.85*(res.y-cling.y)/M)*s,.0032);' +
    'float L=min(.075,.8*cling.y/M);vec2 q=vec2(d.x+d.y,d.x-d.y)*.707;for(int n=0;n<2;n++){float m=clamp(1.-abs(q.x)/L,0.,1.);a+=1.1*pow(m,.8)*exp(-abs(q.y)/(.004*m+1e-4));q=q.yx;}i+=a*k*vec3(1,.93,.74);}' +
    'i=mix(i,.82+.18*tanh(min((i-.82)/.18*.8,8.)),step(.82,i));if(inkT>=0.){vec3 n=texture(ink,v).rgb;float T=.12+(n.r+n.g/255.)*1.63,k=smoothstep(0.,1.,(T-inkT)/(.025+n.b*.2667)+.5);i=mix(i,vec3(1),k);}' +
    'i=i*fade*(1.-white)+white;float z=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))+seed));i+=(z-.5)/255.;o=vec4(mix(i,vec3(.992),step(.985,min(i.r,min(i.g,i.b)))*max(white,step(0.,inkT))),1);}');

  var vMesh = buffer(new Float32Array(MESH), [3, 3, 2]), vCells = buffer(CELLS.data, [2, 4, 4, 1]), vLine = buffer(LINES, [4, 4], true), vNone = g.createVertexArray();
  var texture = function (w, h, mips) { var t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texStorage2D(g.TEXTURE_2D, mips || 1, g.RGBA8, w, h); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, mips ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); return t; };
  function target(w, h, mips) { w = max(1, Math.round(w)); h = max(1, Math.round(h)); var t = texture(w, h, mips), f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); return { t: t, f: f, w: w, h: h }; }
  var into = function (o) { g.bindFramebuffer(g.FRAMEBUFFER, o ? o.f : null); g.viewport(0, 0, o ? o.w : W, o ? o.h : HT); }, full = function () { g.bindVertexArray(vNone); g.drawArrays(g.TRIANGLES, 0, 3); };
  var textTex = texture(text.width, text.height, 1 + floor(Math.log2(max(text.width, text.height)))), R = null, inkReady = false;

  // ---------- derau untuk tinta ----------
  var flowTex, fineTex;
  (function () {
    var w = 480, h = 270, flow = new Float32Array(w * h), fine = new Float32Array(w * h * 2), i, x, y;
    function layer(cells, seed, add) { // kisi acak, dihaluskan dengan bikubik terpisah
      var r = random(seed * 977), gw = cells + 4, gh = floor(cells * 9 / 16) + 4, grid = []; for (i = 0; i < gw * gh; i++) grid.push(Math.sqrt(-2 * Math.log(1 - r())) * cos(2 * PI * r()));
      var cub = function (n, m) { var o = []; for (var a = 0; a < n; a++) { var p = (a + .5) * m / n - .5, k = floor(p), f = p - k, c = [], q = -.75; [f + 1, f, 1 - f, 2 - f].forEach(function (d) { c.push(d <= 1 ? ((q + 2) * d - q - 3) * d * d + 1 : ((q * d - 5 * q) * d + 8 * q) * d - 4 * q); }); o.push([k - 1, c]); } return o; };
      var X = cub(w, gw), Y = cub(h, gh), row = new Float32Array(w * gh), lim = function (v, n) { return v < 0 ? 0 : v >= n ? n - 1 : v; }, j, s;
      for (y = 0; y < gh; y++) for (x = 0; x < w; x++) { s = 0; for (j = 0; j < 4; j++) s += X[x][1][j] * grid[y * gw + lim(X[x][0] + j, gw)]; row[y * w + x] = s; }
      for (y = 0; y < h; y++) for (x = 0; x < w; x++) { s = 0; for (j = 0; j < 4; j++) s += Y[y][1][j] * row[lim(Y[y][0] + j, gh) * w + x]; add(y * w + x, s); }
    }
    [[4, .9, 1], [9, .75, 3], [20, .5, 5], [42, .22, 7]].forEach(function (l) { layer(l[0], l[2], function (k, v) { flow[k] += v * l[1] / l[0]; }); });
    layer(70, 13, function (k, v) { fine[2 * k] = v; }); layer(10, 17, function (k, v) { fine[2 * k + 1] = v; });
    var vel = new Float32Array(w * h * 2), at = function (x, y) { return flow[max(0, min(h - 1, y)) * w + max(0, min(w - 1, x))]; };
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { vel[2 * (y * w + x)] = (at(x, y + 1) - at(x, y - 1)) * w / 32; vel[2 * (y * w + x) + 1] = -(at(x + 1, y) - at(x - 1, y)) * w / 32; }
    var up = function (d) { var t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); g.texImage2D(g.TEXTURE_2D, 0, g.RG16F, w, h, 0, g.RG, g.FLOAT, d); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.MIRRORED_REPEAT); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.MIRRORED_REPEAT); return t; };
    flowTex = up(vel); fineTex = up(fine);
  })();
  function makeInk() {
    var r = random(9), dots = [], i, a = W / HT; for (i = 0; i < 150; i++) dots.push(16 * r(), 9 * r(), .15 + .8 * r(), .2 + .7 * r());
    var cut = TALL ? [min(1, 1), min(1, a * 16 / 9), 1, 0] : [min(1, a * 9 / 16), min(1, 16 / 9 / a), 0, 0];
    into(R.ink); g.disable(g.BLEND); pInk.use().tex('flow', 0, flowTex).tex('fine', 1, fineTex).f('cut', cut).arr('dots', 4, dots)
      .arr('blob', 4, [4.5, -1.6, 0, 5.2, 13.8, 10.6, .02, 5, 3.2, 10.4, .1, 4.6, 17.2, 3.2, .16, 4.4, -1.6, 4.8, .18, 4.3, 10.5, -1.8, .22, 4.6, 8.4, 10.8, .26, 4.2, 16.8, -.8, .3, 5]); full(); inkReady = true;
  }

  // ---------- ukuran kanvas ----------
  var quality = 1;
  function drop(o) { if (o) { g.deleteTexture(o.t); g.deleteFramebuffer(o.f); } }
  function resize(w, h) {
    W = w; HT = h; cv.width = W; cv.height = HT; BASE = TALL ? min(W, HT * .8) : min(W, HT * 16 / 9); M = TALL ? BASE * 16 / 9 : BASE;
    if (R) { Object.keys(R).forEach(function (k) { drop(R[k].t ? R[k] : null); }); g.deleteFramebuffer(R.ms.f); g.deleteRenderbuffer(R.ms.c); g.deleteRenderbuffer(R.ms.d); }
    var ms = { f: g.createFramebuffer(), c: g.createRenderbuffer(), d: g.createRenderbuffer() }, n = min(4, g.getParameter(g.MAX_SAMPLES));
    g.bindFramebuffer(g.FRAMEBUFFER, ms.f); g.bindRenderbuffer(g.RENDERBUFFER, ms.c); g.renderbufferStorageMultisample(g.RENDERBUFFER, n, g.RGBA8, W, HT); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.RENDERBUFFER, ms.c);
    g.bindRenderbuffer(g.RENDERBUFFER, ms.d); g.renderbufferStorageMultisample(g.RENDERBUFFER, n, g.DEPTH_COMPONENT24, W, HT); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, ms.d);
    R = { ms: ms, light: target(W, HT), logo: target(W, HT), worn: target(W, HT), ink: target(W, HT), src: target(W / 2, HT / 2, 5), a1: target(W / 2, HT / 2), b1: target(W / 2, HT / 2), a2: target(W / 8, HT / 8), b2: target(W / 8, HT / 8), a3: target(W / 16, HT / 16), b3: target(W / 16, HT / 16), r1: target(W / 3, HT / 3), r2: target(W / 3, HT / 3) };
    inkReady = still = false;
  }
  function fit() {
    var w = host.clientWidth || innerWidth, h = host.clientHeight || innerHeight, k = min(devicePixelRatio || 1, 2, Math.sqrt((TALL ? 1.3e6 : 2.1e6) / (w * h))) * quality;
    resize(Math.round(w * k), Math.round(h * k));
  }

  // ---------- satu bingkai ----------
  var view = function (p) { return p.f('cp', cam.p).f('cr', cam.r).f('cu', cam.u).f('cf', cam.f).f('zoom', 2 * LENS * BASE / W, 2 * LENS * BASE / HT); };
  function blur(a, b, sigma, lod) { pBlur.use().f('s', sigma).f('lod', lod); into(a); pBlur.tex('a', 0, R.src.t).f('d', 1 / a.w, 0); full(); into(b); pBlur.tex('a', 0, a.t).f('d', 0, 1 / b.h).f('lod', 0); full(); }
  function render(t) {
    var b = story(t), logo = R.logo, i; aim(t);
    // cahaya
    buildLines(t, b); into(R.light); g.disable(g.BLEND); g.clearColor(0, 0, 0, 1); g.clear(g.COLOR_BUFFER_BIT);
    if (lines) {
      g.enable(g.BLEND); g.blendEquation(g.MAX); g.blendFunc(g.ONE, g.ONE); pLine.use().f('res', W, HT); g.bindVertexArray(vLine.v); g.bindBuffer(g.ARRAY_BUFFER, vLine.b); g.bufferSubData(g.ARRAY_BUFFER, 0, LINES, 0, lines * 8);
      g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, lines); g.blendEquation(g.FUNC_ADD); g.disable(g.BLEND);
    }
    // logo 3D dan teks
    g.bindFramebuffer(g.FRAMEBUFFER, R.ms.f); g.viewport(0, 0, W, HT); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    if (t < MELT[0]) {
      var pull = max(0, tension(t)), C = [], N = [], A = [], B = [], S = [], gp = glintPos(t); LAMPS.forEach(function (l, k) { var n = unit(sub(l[1], l[0])), u = unit(cross([0, 1, 0], n)); C.push.apply(C, l[0]); N.push.apply(N, n); A.push.apply(A, u); B.push.apply(B, cross(n, u)); S.push(l[2], l[3], l[4] * (k > 3 ? pull : 1)); });
      g.enable(g.DEPTH_TEST); view(pSolid.use()).arr('lc[0]', 3, C).arr('ln[0]', 3, N).arr('lu[0]', 3, A).arr('lv[0]', 3, B).arr('ls[0]', 3, S).f('spot', gp[0], gp[1], gp[2] + .9, 260 * smooth(t, GLINT[0] - .1, GLINT[0] + .15) * (1 - smooth(t, GLINT[1], GLINT[1] + .5)));
      g.bindVertexArray(vMesh.v);
      PARTS.forEach(function (p, k) { var m = p.move(t, b, p.at); if (!m) return; pSolid.mat('rot', turn(m[1])).f('at', p.at[0] + m[0][0], p.at[1] + m[0][1], p.at[2] + m[0][2]).f('size', m[2]).f('glow', m[3]).f('boxOnly', k > 0 && k < 4 ? 1 : 0); g.drawArrays(g.TRIANGLES, p.first, p.count); });
      g.disable(g.DEPTH_TEST);
      if (t > TITLE[0] && t < TITLE_OUT[1] + .05) {
        pText.use().tex('t', 0, textTex); if (drawText(t)) { g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, g.RGBA, g.UNSIGNED_BYTE, text); g.generateMipmap(g.TEXTURE_2D); }
        g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); var lo = world(TX, TY + TH, 0), hi = world(TX + TW, TY, 0); view(pText).f('area', lo[0], lo[1], hi[0], hi[1]); g.bindVertexArray(vNone); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); g.disable(g.BLEND);
      }
    }
    g.bindFramebuffer(g.READ_FRAMEBUFFER, R.ms.f); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, logo.f); g.blitFramebuffer(0, 0, W, HT, 0, 0, W, HT, g.COLOR_BUFFER_BIT, g.NEAREST);
    // gerusan jadi partikel
    if (t > 14.2) {
      var c0 = project([CELLS.box[0], CELLS.box[1], 1.2]), c1 = project([CELLS.box[2], CELLS.box[3], 1.2]), x = max(0, Math.round(c0[0])), y = max(0, Math.round(HT - c0[1]));
      g.bindFramebuffer(g.READ_FRAMEBUFFER, logo.f); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, R.worn.f); g.blitFramebuffer(0, 0, W, HT, 0, 0, W, HT, g.COLOR_BUFFER_BIT, g.NEAREST); into(R.worn);
      g.enable(g.SCISSOR_TEST); g.scissor(x, y, max(0, min(W, Math.round(c1[0])) - x), max(0, min(HT, Math.round(HT - c1[1])) - y)); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.disable(g.SCISSOR_TEST);
      g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); view(pErode.use()).f('t', t).tex('l', 0, logo.t); g.bindVertexArray(vCells.v); g.drawArrays(g.TRIANGLES, 0, CELLS.data.length / 11); g.disable(g.BLEND); logo = R.worn;
    }
    // pendar
    var burst = smooth(t, T_HIT - .02, T_HIT + .06) * (1 - smooth(b, HIT + .22, HIT + 1.3)), arrow = project(ARROW_C), s = M / 1920;
    into(R.src); pBright.use().tex('a', 0, R.light.t).tex('b', 1, logo.t).f('k', (.13 + .28 * burst) / 1.55).f('mode', 0); full(); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, R.src.t); g.generateMipmap(g.TEXTURE_2D);
    blur(R.a1, R.b1, max(.6, 2 * s), 0); blur(R.a2, R.b2, max(.6, 1.75 * s), 2); blur(R.a3, R.b3, max(.6, 2.75 * s), 3);
    // berkas cahaya saat panah menghantam
    var ra = R.r1, rb = R.r2, tmp;
    if (burst > 0) {
      into(ra); pBright.use().tex('a', 0, R.light.t).tex('b', 1, logo.t).f('mode', 1); full(); var reach = TALL ? 1.3 : .55; pRays.use().f('c', (arrow[0] - M * .05) / W, 1 - arrow[1] / HT);
      for (i = 0; i < 7; i++) { into(rb); pRays.tex('a', 0, ra.t).f('s', reach); full(); reach *= .55; tmp = ra; ra = rb; rb = tmp; }
    }
    // gabung
    var inking = b < INK[1] + .15; if (inking && !inkReady) makeInk();
    var star = [0, 0, 0, .3], cling = [0, 0, 0, 0], shake = [0, 0], hit = t - T_HIT, p;
    if (t > GLINT[0] - .1 && t < GLINT[1] + .15) { p = project(glintPos(t)); star = [p[0], p[1], .55 * smooth(t, GLINT[0] - .1, GLINT[0] + .15), .3]; }
    if (t > STAR - .03 && t < STAR + 1.6) { p = project(FR[4]); cling = [p[0], p[1], smooth(t, STAR - .03, STAR + .16) * pow(1 - smooth(t, STAR + .3, STAR + 1.6), 1.5), 0]; }
    if (hit >= 0 && hit < .6) { var k = M * .01 * exp(-hit * 7); shake = [k * sin(hit * 95 / SPEED), k * cos(hit * 78 / SPEED)]; }
    into(null); pFinal.use().tex('light', 0, R.light.t).tex('logo', 1, logo.t).tex('b1', 2, R.b1.t).tex('b2', 3, R.b2.t).tex('b3', 4, R.b3.t).tex('ray', 5, ra.t).tex('ink', 6, R.ink.t)
      .f('res', W, HT).f('c', arrow[0], arrow[1]).f('shake', shake).f('M', M).f('solid', smooth(b, SOLID, SOLID + .3)).f('burst', burst).f('age', b - HIT).f('inkT', inking ? b : -1).f('star', star).f('cling', cling).f('fade', 1 - smooth(t, MELT[0] - .3, MELT[0] + .1)).f('white', smooth(t, MELT[0], MELT[1])).f('seed', (t * 7.13) % 1); full();
  }

  cv.addEventListener('webglcontextlost', function () { api.lost = true; });
  var api = { canvas: cv, render: render, resize: resize, fit: fit, lost: false, free: function () { var x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); } };
  // Putar dari awal; done() dipanggil sekali saat habis atau gagal di tengah jalan
  api.start = function (done) {
    var time = 0, prev = 0, slow = 0, count = 0;
    fit(); [7.2, 10.6, 15.5, 0].forEach(render); // pemanasan: semua program dan tekstur siap sebelum jam berjalan
    host.insertBefore(cv, host.firstChild);
    requestAnimationFrame(function step(now) {
      if (!cv.isConnected) return; if (api.lost) return done();
      var dt = prev ? now - prev : 0; prev = now; time += min(100, dt) / 1000 * SPEED; // tab tersembunyi: animasi menunggu, tidak melompat
      if (time >= DUR) return done();
      // perangkat lambat: turunkan resolusi, bukan melompati adegan
      if (dt > 0 && dt < 250) { slow += dt; if (++count === 24) { if (slow / count > 40 && quality > .5) { quality *= .75; fit(); } slow = count = 0; } }
      try { render(time); } catch (e) { return done(); }
      requestAnimationFrame(step);
    });
  };
  return api;
};
