/**
 * Where the red marks are in the captures of the writeups, in pixels of the original image:
 * [left, top, right, bottom]. The key is the last part of the address of the capture.
 * A capture that is not here has no mark and is shown whole.
 */
export type Mark = [left: number, top: number, right: number, bottom: number];

export type MarkedCapture = { width: number; height: number; marks: Mark[] };

export const WRITEUP_MARKS: Record<string, MarkedCapture> = {
  // 3cx-supply-chain
  "b19c209b-02b7-4236-b6c8-18ba8794615a": { width: 498, height: 236, marks: [[28, 162, 163, 223]] },
  "8c891f15-c939-4aec-83a8-f691e3571368": { width: 640, height: 186, marks: [[382, 41, 548, 79]] },
  "0c72cdb2-7ea4-42a9-bccb-53b51cae5d87": { width: 1001, height: 369, marks: [[2, 40, 894, 130]] },
  "1d64fd7f-f3c9-4fd5-b785-de14dc28e264": { width: 1019, height: 754, marks: [[5, 349, 740, 401]] },
  "02af2b87-c276-44d4-98b4-0d019492a7ae": {
    width: 1919,
    height: 990,
    marks: [[650, 452, 822, 502]],
  },
  "60ac348a-2088-4390-bc62-7e3ef0fa39fc": {
    width: 1919,
    height: 989,
    marks: [[648, 455, 822, 503]],
  },
  "3cee1ea6-7a4b-47a6-918f-c0b4c5b79b30": { width: 971, height: 580, marks: [[0, 267, 810, 317]] },
  "54e6eb7b-cf5a-4773-aed2-2f1c50068e23": {
    width: 453,
    height: 304,
    marks: [[251, 213, 317, 258]],
  },
  "ba800fb9-c19b-4fbe-a9e5-ede42f08ced7": { width: 732, height: 658, marks: [[23, 361, 231, 433]] },
  "13339241-d0ee-4517-9b52-0c0d5483b2f4": {
    width: 1919,
    height: 874,
    marks: [[461, 258, 1239, 369]],
  },
  // blackenergy
  "blackenergy-cmd.webp": { width: 1392, height: 440, marks: [[3, 346, 1262, 370]] },
  "blackenergy-rootkit.webp": { width: 1387, height: 441, marks: [[3, 333, 1272, 358]] },
  "blackenergy-malfind.webp": { width: 1568, height: 673, marks: [[0, 361, 980, 535]] },
  "blackenergy-handles.webp": { width: 1568, height: 373, marks: [[0, 239, 1026, 265]] },
  "blackenergy-ldrmodules.webp": { width: 1568, height: 713, marks: [[0, 139, 669, 163]] },
  "blackenergy-direccion-base.webp": { width: 1114, height: 196, marks: [[192, 1, 274, 25]] },
  // brave
  "753deb98-1102-45d0-a104-5773abe1b780": { width: 1229, height: 352, marks: [[0, 220, 298, 247]] },
  "24b174f2-0095-41fc-b51f-c6f574ef5cfb": {
    width: 1139,
    height: 181,
    marks: [[489, 17, 599, 181]],
  },
  "222228dc-e227-4953-a2c6-b490a1b03151": {
    width: 1028,
    height: 244,
    marks: [[158, 108, 585, 130]],
  },
  "4b6143f1-51bf-4aec-9ed0-21699dd3acf4": {
    width: 1499,
    height: 626,
    marks: [
      [74, 279, 199, 315],
      [79, 549, 632, 591],
    ],
  },
  "c0d5b97b-4e6d-45ef-90b1-5d63173d43cd": {
    width: 1208,
    height: 218,
    marks: [
      [0, 97, 210, 124],
      [108, 183, 348, 211],
    ],
  },
  "81883e68-d1f0-4e28-83dd-541e61875879": {
    width: 1919,
    height: 679,
    marks: [
      [472, 186, 708, 241],
      [1359, 122, 1434, 156],
    ],
  },
  "b22a8267-012e-46e7-83d9-8d852f226f14": {
    width: 1902,
    height: 357,
    marks: [
      [11, 98, 275, 150],
      [550, 97, 777, 123],
    ],
  },
  "ea188541-f0ab-403f-9668-77c624ffced7": { width: 1053, height: 86, marks: [[436, 44, 827, 70]] },
  "447472f8-644f-49e1-b290-a8a2011073ee": {
    width: 1919,
    height: 244,
    marks: [[1561, 146, 1899, 190]],
  },
  // fakegpt
  "20491f03-e5bc-41d6-a738-85924734e131": {
    width: 1280,
    height: 686,
    marks: [[377, 144, 639, 181]],
  },
  "47a4d8f2-82df-43c4-acbd-cba0a373eb79": {
    width: 1280,
    height: 686,
    marks: [[124, 265, 1026, 357]],
  },
  "16f2b2f8-d77a-4235-8e9b-132baa8ad4ef": {
    width: 1280,
    height: 684,
    marks: [[121, 111, 964, 237]],
  },
  "a0482995-0dbd-4510-94b5-770ba00bfa94": {
    width: 1280,
    height: 684,
    marks: [[446, 225, 531, 256]],
  },
  "5b0a805e-0e3c-4386-8c1d-9d94db25cf20": {
    width: 1280,
    height: 683,
    marks: [[126, 337, 700, 442]],
  },
  "3c8cd8a1-3cad-450d-ae8c-4e48e5377425": {
    width: 1280,
    height: 683,
    marks: [[336, 300, 513, 332]],
  },
  "7a72845f-873b-4277-91eb-84ed33409ac1": { width: 1117, height: 136, marks: [[139, 31, 556, 66]] },
  "a5aee07c-74b8-421d-9bc7-adc16fe84315": {
    width: 1280,
    height: 590,
    marks: [[124, 111, 838, 262]],
  },
  "8e4a600b-636f-498a-bbcd-af784e3a3b18": {
    width: 1280,
    height: 481,
    marks: [[233, 191, 334, 219]],
  },
  // insider
  "6ce6484d-266e-4f70-a405-540a34dc166d": {
    width: 1919,
    height: 1031,
    marks: [
      [92, 172, 171, 200],
      [293, 110, 863, 221],
    ],
  },
  "ca14b408-c609-4804-a8d1-9e1e0be75e93": { width: 1712, height: 38, marks: [[0, 13, 286, 38]] },
  "1985fc5c-5035-4788-b1dc-136937aa8def": {
    width: 1919,
    height: 1031,
    marks: [[200, 822, 415, 855]],
  },
  "0665a7fa-0120-40bd-9c78-1dabc4c50392": {
    width: 1919,
    height: 1033,
    marks: [[290, 114, 438, 150]],
  },
  "029196a9-f756-412c-b22c-30a99d29991f": {
    width: 1919,
    height: 1032,
    marks: [[307, 515, 732, 542]],
  },
  "08588095-df75-4481-8b7f-2d7b2d414c41": {
    width: 1918,
    height: 1030,
    marks: [[306, 891, 613, 919]],
  },
  "2323a598-cdaa-446a-8833-a406f774f4ef": {
    width: 1919,
    height: 1030,
    marks: [[321, 450, 390, 480]],
  },
  "79f5e163-2c52-4a60-8cbd-04fe53ee2548": {
    width: 1318,
    height: 300,
    marks: [[289, 252, 404, 281]],
  },
  "83037076-3a1c-4980-8c13-181b51d91be0": {
    width: 1919,
    height: 1030,
    marks: [[299, 474, 680, 519]],
  },
  "84734ccb-16c0-414b-a218-791d79072737": {
    width: 1919,
    height: 1030,
    marks: [[304, 569, 900, 598]],
  },
  "79cb80a3-1314-4a27-ad8f-02ab720b2778": {
    width: 1919,
    height: 1032,
    marks: [[350, 651, 582, 677]],
  },
  // kraken-keylogger
  "b86b6d76-9ce8-4ba3-b624-e6c09a599aca": {
    width: 1919,
    height: 765,
    marks: [[72, 640, 962, 676]],
  },
  "374460b3-cc00-4370-92b8-f57314f73f7f": {
    width: 1919,
    height: 705,
    marks: [[669, 138, 1167, 170]],
  },
  "d90bd828-61c8-496a-898b-51b3258a38ca": {
    width: 1919,
    height: 941,
    marks: [[230, 358, 604, 393]],
  },
  "58432dd5-3392-4c56-86c2-a0f29f878073": {
    width: 1919,
    height: 952,
    marks: [[856, 531, 1130, 594]],
  },
  "2626371b-fffe-46c0-a29c-a2b65c9d08fc": {
    width: 1918,
    height: 966,
    marks: [[379, 216, 1125, 254]],
  },
  "87c6afc5-03a3-4a5f-afb4-cb9c7f1be313": { width: 1784, height: 681, marks: [[0, 34, 234, 62]] },
  "2726d701-d2c6-48e4-8d7d-ae9d29ed42dc": {
    width: 1697,
    height: 729,
    marks: [[11, 288, 479, 349]],
  },
  "8e3a1d54-2f96-40ab-892b-9b31c71b228a": {
    width: 1919,
    height: 938,
    marks: [
      [187, 131, 696, 170],
      [1312, 133, 1437, 166],
    ],
  },
  "16bdef9d-85ff-4e8e-a16b-cbd65291dd15": {
    width: 1919,
    height: 350,
    marks: [[1176, 162, 1306, 290]],
  },
  // lockdown
  "adf7b37e-784a-4d90-9431-2ba8ff7f983f": {
    width: 1418,
    height: 411,
    marks: [[225, 102, 493, 152]],
  },
  "3e57f440-c046-4f4e-b052-5c387afdc7dc": {
    width: 1918,
    height: 595,
    marks: [[558, 61, 702, 595]],
  },
  "5340fc2b-e50d-44fb-b433-bfcf71332dfa": {
    width: 1919,
    height: 611,
    marks: [
      [558, 152, 901, 191],
      [557, 544, 936, 583],
    ],
  },
  "d2e41307-e168-4c31-bc8d-06de1afa79ed": {
    width: 1919,
    height: 781,
    marks: [
      [530, 238, 920, 340],
      [0, 643, 172, 668],
    ],
  },
  "b0514156-c66c-4592-90e2-8e2c6376e676": {
    width: 1916,
    height: 309,
    marks: [[225, 83, 699, 129]],
  },
  "237520df-9071-48e7-8f6d-709216ba2bd9": {
    width: 915,
    height: 337,
    marks: [
      [106, 63, 220, 92],
      [0, 289, 246, 314],
    ],
  },
  "5fd43e23-96dc-4103-bd4a-74e091378e65": { width: 1919, height: 49, marks: [[218, 24, 751, 49]] },
  "d92beb41-8514-4ed3-bc7d-3b41edee818a": { width: 324, height: 534, marks: [[22, 267, 81, 306]] },
  "671ec9c4-3ec5-469f-b1db-d8f4d981c766": { width: 997, height: 755, marks: [[0, 636, 949, 663]] },
  "00a1dee9-6e80-471c-af96-199cb6841270": {
    width: 1640,
    height: 408,
    marks: [[15, 356, 764, 408]],
  },
  "bf799409-6343-42ba-aac7-d1ead5975b0d": { width: 600, height: 225, marks: [[5, 86, 244, 125]] },
  "94416327-8b4e-4192-a412-1b74799bf8ec": { width: 325, height: 90, marks: [[204, 25, 286, 77]] },
  // meta
  "meta-camara.webp": { width: 945, height: 676, marks: [[2, 266, 400, 285]] },
  "meta-fecha.webp": { width: 943, height: 676, marks: [[2, 474, 435, 494]] },
  "meta-comentario.webp": { width: 944, height: 791, marks: [[2, 481, 605, 502]] },
  "meta-coincidencias.webp": { width: 799, height: 770, marks: [[297, 538, 502, 597]] },
  "meta-ciudad.webp": { width: 892, height: 355, marks: [[12, 10, 406, 87]] },
  // oski
  "0072dd05-08a7-4cbf-ad8a-6ff5af4637bf": {
    width: 1360,
    height: 692,
    marks: [[117, 292, 498, 326]],
  },
  "d10675a0-6ea6-4d7a-bfbf-4772e96061f3": {
    width: 1360,
    height: 694,
    marks: [[548, 375, 828, 410]],
  },
  "eee18e24-e49c-417e-9597-327a61aef554": {
    width: 1360,
    height: 692,
    marks: [[126, 245, 345, 280]],
  },
  "65378f20-2880-46b6-afe5-dced8c931ae0": {
    width: 1360,
    height: 692,
    marks: [[740, 326, 987, 359]],
  },
  "c5d98813-68b2-4317-b313-9092c7183025": {
    width: 1360,
    height: 692,
    marks: [[387, 182, 633, 272]],
  },
  "7b8547fe-ee31-4a8b-8ddb-bbcb1979f930": {
    width: 1360,
    height: 694,
    marks: [[192, 346, 538, 425]],
  },
  // psexec-hunt
  "2b70021f-082b-4906-a677-bc9b3cb0ed43": {
    width: 1359,
    height: 720,
    marks: [[266, 499, 959, 527]],
  },
  "aa286e4d-6720-4a8c-980e-80b9266fd280": {
    width: 1358,
    height: 719,
    marks: [[835, 191, 943, 226]],
  },
  "a015f3e3-a366-4677-a110-361bee8f24eb": {
    width: 1359,
    height: 720,
    marks: [
      [730, 389, 842, 431],
      [25, 605, 515, 634],
    ],
  },
  "388afcec-5bfa-40bc-b327-b737bfc6028e": {
    width: 1359,
    height: 719,
    marks: [
      [776, 298, 932, 348],
      [69, 607, 276, 636],
    ],
  },
  "9240fc73-151f-4c66-b4d9-0005f7cacb9b": { width: 1359, height: 100, marks: [[772, 0, 928, 48]] },
  "222a4dd6-19c0-4944-bfd3-86f01eefa080": {
    width: 1359,
    height: 719,
    marks: [[379, 456, 970, 483]],
  },
  // ramnit
  "87f3e5ae-5851-40d0-a420-143e9a8b520d": { width: 1361, height: 606, marks: [[0, 353, 545, 386]] },
  "d5ef71aa-316d-4d24-ac18-8bab4c51c19e": {
    width: 1360,
    height: 170,
    marks: [[385, 100, 508, 163]],
  },
  "f5170c7a-95cc-42f6-b15b-4aca0b75bba6": {
    width: 1360,
    height: 528,
    marks: [[161, 269, 387, 315]],
  },
  "d7196ff7-4640-40e5-8637-52d2c97c1347": {
    width: 1360,
    height: 176,
    marks: [[2, 130, 1051, 163]],
  },
  "47526e6d-9209-42d5-9660-34e5bca999e1": {
    width: 1360,
    height: 643,
    marks: [[110, 353, 504, 389]],
  },
  "b70b9fe7-a0c8-4b37-bf34-070b57b39d95": {
    width: 1360,
    height: 526,
    marks: [[104, 225, 224, 266]],
  },
  // red-stealer
  "88adefa6-f34b-4cdb-bd4d-469523a42c94": {
    width: 1359,
    height: 681,
    marks: [[673, 342, 1064, 380]],
  },
  "134de7f4-ae18-4f50-ad89-8b808a0e2296": {
    width: 1358,
    height: 677,
    marks: [[117, 333, 190, 366]],
  },
  "48799136-931a-4cea-943a-c133c2877e02": {
    width: 1359,
    height: 679,
    marks: [[317, 353, 514, 394]],
  },
  "c292cdb6-5f25-4c2a-8650-2f21eb93e889": {
    width: 1359,
    height: 682,
    marks: [[110, 328, 346, 385]],
  },
  "feb052c9-cb5f-4e3e-a2c4-c6bf3359c689": {
    width: 1359,
    height: 677,
    marks: [[353, 247, 542, 301]],
  },
  "995a1d9d-0c1e-42a2-bea7-2a6698f5e06d": {
    width: 1359,
    height: 677,
    marks: [[26, 295, 527, 347]],
  },
  "fecb3742-2293-4ee2-a797-ee0b12d7bc13": {
    width: 1359,
    height: 679,
    marks: [[74, 243, 353, 619]],
  },
  // silent-breach
  "edb535db-8b60-47bf-92f2-49bb9976dfc9": {
    width: 1005,
    height: 1030,
    marks: [
      [50, 270, 227, 298],
      [203, 713, 416, 751],
    ],
  },
  "1b8f7ad5-dbc5-48d5-8bcf-f3ad92455397": {
    width: 1048,
    height: 544,
    marks: [
      [441, 118, 555, 146],
      [452, 466, 885, 492],
    ],
  },
  "12298d37-097c-4ad7-9a2e-052847ce1474": {
    width: 1919,
    height: 608,
    marks: [[346, 138, 765, 177]],
  },
  "f68aa84e-4958-460e-bfb0-df7eead40efc": {
    width: 1919,
    height: 609,
    marks: [[344, 294, 749, 332]],
  },
  "4a56f69a-bdce-4d51-9ef7-722bd323503f": {
    width: 1919,
    height: 506,
    marks: [[440, 291, 1218, 321]],
  },
  "a8fb7a43-b78b-485c-ba74-1851a43263c0": {
    width: 1919,
    height: 656,
    marks: [[941, 523, 1146, 637]],
  },
  "7085e74c-4b58-4a80-bb4b-646c107d33ac": {
    width: 1538,
    height: 923,
    marks: [[291, 632, 1533, 896]],
  },
  "04e4b21d-8a5b-4496-b38c-919dfe1a9b4e": {
    width: 1680,
    height: 923,
    marks: [
      [449, 254, 709, 293],
      [477, 494, 853, 547],
    ],
  },
  "4447564c-b0f6-407a-80e8-4bbf34258150": {
    width: 1919,
    height: 952,
    marks: [[686, 888, 1186, 928]],
  },
  // sysinternals
  "a15ee811-9280-4d12-b489-71921196507d": {
    width: 1919,
    height: 720,
    marks: [[339, 259, 477, 292]],
  },
  "863dad4b-d362-455f-88be-afd14c0d575e": {
    width: 1919,
    height: 220,
    marks: [[573, 83, 762, 122]],
  },
  "888d6ec3-e5d4-42d9-8a60-338c26a781d0": {
    width: 1919,
    height: 407,
    marks: [[451, 155, 840, 194]],
  },
  "d941a351-1af6-430b-8691-73a7cdf0cbb0": {
    width: 1919,
    height: 838,
    marks: [[941, 648, 1544, 703]],
  },
  "9b252670-24ba-4c2d-aa6f-29608e4c734d": {
    width: 1896,
    height: 620,
    marks: [[38, 466, 822, 505]],
  },
  "82684056-3481-4042-ac34-e722ba27cb83": {
    width: 1919,
    height: 813,
    marks: [[358, 593, 983, 647]],
  },
  "dc32d486-052f-4f41-9325-2f66b695beb6": {
    width: 1919,
    height: 400,
    marks: [[45, 331, 1104, 400]],
  },
  // thecrime
  "6c9a3577-c232-4679-99e2-4d02e2c3d19e": {
    width: 1919,
    height: 755,
    marks: [
      [342, 534, 509, 580],
      [909, 534, 1421, 577],
    ],
  },
  "af81daed-bee2-48c1-bf41-f885349e3076": {
    width: 1919,
    height: 753,
    marks: [[435, 154, 791, 700]],
  },
  "c5037582-b9eb-406a-8c43-a07a6fba806e": {
    width: 1919,
    height: 709,
    marks: [
      [651, 410, 792, 460],
      [1198, 411, 1693, 517],
    ],
  },
  "cb770373-b49d-4ef4-ae82-40b890c85869": {
    width: 1919,
    height: 565,
    marks: [[520, 336, 724, 397]],
  },
  "f142f12d-7455-4553-bf8e-c80f1c9f7840": {
    width: 1919,
    height: 528,
    marks: [
      [3, 269, 172, 317],
      [336, 5, 957, 55],
    ],
  },
  "766d55ae-7f81-4f0f-b4f0-77730ce3b2ad": {
    width: 788,
    height: 518,
    marks: [[249, 168, 384, 228]],
  },
  "a907211b-3101-47c9-86c4-c75782014af3": {
    width: 1924,
    height: 594,
    marks: [
      [0, 231, 307, 318],
      [1203, 366, 1540, 488],
    ],
  },
  "26d5bbd2-33b0-4ba5-90fb-dd7f821a9c8e": {
    width: 1919,
    height: 624,
    marks: [[325, 411, 490, 476]],
  },
  "801fa45a-1503-4a09-ab56-4e96010da5f7": {
    width: 1274,
    height: 688,
    marks: [
      [0, 234, 151, 307],
      [1053, 485, 1155, 538],
    ],
  },
  // tomcat-takeover
  "tomcat-takeover-conversaciones.webp": {
    width: 1919,
    height: 879,
    marks: [[234, 153, 516, 177]],
  },
  "tomcat-takeover-pais.webp": { width: 1120, height: 766, marks: [[50, 439, 488, 490]] },
  "tomcat-takeover-gobuster.webp": { width: 1914, height: 879, marks: [[44, 753, 307, 774]] },
  "tomcat-takeover-manager.webp": { width: 1916, height: 878, marks: [[684, 395, 934, 467]] },
  "tomcat-takeover-credenciales.webp": { width: 1913, height: 881, marks: [[60, 771, 296, 793]] },
  "tomcat-takeover-war.webp": { width: 1914, height: 878, marks: [[779, 328, 978, 350]] },
  "tomcat-takeover-cron.webp": { width: 1911, height: 876, marks: [[1284, 275, 1420, 297]] },
  // web-investigation
  "dbe31eed-9a78-4ae2-a788-40298f3654fc": {
    width: 1355,
    height: 608,
    marks: [[678, 139, 989, 590]],
  },
  "bfc43e89-8e5d-4ffb-beb3-318f481611bf": {
    width: 1358,
    height: 570,
    marks: [[203, 418, 456, 460]],
  },
  "68a2b322-60e4-4f67-bec0-6d57bc5cb249": {
    width: 1360,
    height: 608,
    marks: [[5, 326, 1108, 371]],
  },
  "555162bb-ccba-4c9d-8532-7fc76ee765f6": {
    width: 1360,
    height: 607,
    marks: [[4, 343, 1264, 387]],
  },
  "bb92c51d-db0f-4a3a-9788-daa5167844f7": {
    width: 1360,
    height: 643,
    marks: [[233, 71, 1106, 138]],
  },
  "ba67bfd3-7cd0-4551-ab19-5ba23d397923": {
    width: 1360,
    height: 607,
    marks: [[151, 360, 1168, 387]],
  },
  "85cf449c-f932-4976-b8be-a07818f27dff": {
    width: 1360,
    height: 608,
    marks: [[2, 136, 1359, 219]],
  },
  "d34c3b30-1a71-4157-892e-d9a034bdc390": {
    width: 1360,
    height: 609,
    marks: [[234, 382, 1030, 412]],
  },
  "1391a5c4-b2aa-4557-a483-6b020e48c2a7": {
    width: 1360,
    height: 609,
    marks: [[278, 72, 562, 106]],
  },
  "6e16c15f-b41b-4122-b8c9-138ec6c04076": {
    width: 1360,
    height: 607,
    marks: [[716, 136, 1260, 218]],
  },
  "452e7ffa-e8f7-47c3-abad-0e1b0e1284b6": {
    width: 1360,
    height: 733,
    marks: [[134, 641, 372, 687]],
  },
  "f5a8f30a-219b-4bf5-8ab7-fec075a8613f": {
    width: 1360,
    height: 608,
    marks: [[233, 271, 932, 304]],
  },
  // webstrike
  "5ecd67c4-128e-445b-8b2d-f275414897f5": { width: 1919, height: 707, marks: [[314, 61, 932, 97]] },
  "cfdd25ea-6696-4f0b-b343-9d6b0aaa7cad": {
    width: 1919,
    height: 697,
    marks: [
      [314, 440, 1067, 477],
      [314, 592, 490, 631],
    ],
  },
  "ed7e7006-b79d-4a47-bd49-4d44406412d4": {
    width: 1919,
    height: 648,
    marks: [
      [315, 397, 1064, 476],
      [314, 592, 529, 631],
    ],
  },
  "38647344-e3d4-4122-991e-0faf5d2c0db8": {
    width: 1919,
    height: 687,
    marks: [
      [318, 35, 543, 65],
      [317, 418, 551, 442],
    ],
  },
  "981fc5fc-df23-4700-a18d-212ddb5ce93a": {
    width: 947,
    height: 596,
    marks: [[493, 399, 644, 436]],
  },
  "fcf6f3e5-5f0e-4c11-abde-e95acb8d5630": {
    width: 1589,
    height: 763,
    marks: [[320, 701, 735, 735]],
  },
};
