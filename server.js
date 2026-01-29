const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// 词汇库 - 场景词汇映射表
const vocabularyDB = {
  '超市': {
    core: [
      { pinyin: 'shōu yín yuán', hanzi: '收银员' },
      { pinyin: 'huò jià', hanzi: '货架' },
      { pinyin: 'gòu wù chē', hanzi: '购物车' },
      { pinyin: 'shōu yín tái', hanzi: '收银台' },
      { pinyin: 'bǎo ān', hanzi: '保安' },
      { pinyin: 'dǎ biǎo jī', hanzi: '打标机' },
      { pinyin: 'bīng xiāng', hanzi: '冰箱' },
      { pinyin: 'cè suǒ', hanzi: '厕所' },
      { pinyin: 'cún bāo xiāng', hanzi: '存包箱' },
      { pinyin: 'jià mìàn shī', hanzi: '理货员' }
    ],
    items: [
      { pinyin: 'píng guǒ', hanzi: '苹果' },
      { pinyin: 'niú nǎi', hanzi: '牛奶' },
      { pinyin: 'miàn bāo', hanzi: '面包' },
      { pinyin: 'jī dàn', hanzi: '鸡蛋' },
      { pinyin: 'xiāng jiāo', hanzi: '香蕉' },
      { pinyin: 'shū cài', hanzi: '蔬菜' },
      { pinyin: 'guǒ zhī', hanzi: '果汁' },
      { pinyin: 'bǐng gān', hanzi: '饼干' },
      { pinyin: 'qiāo kè lì', hanzi: '巧克力' },
      { pinyin: 'bào zhǐ', hanzi: '报纸' },
      { pinyin: 'yá gāo', hanzi: '牙膏' },
      { pinyin: 'xǐ fà shuǐ', hanzi: '洗发水' },
      { pinyin: 'wèi shēng zhǐ', hanzi: '卫生纸' },
      { pinyin: 'guǒ dòng', hanzi: '果冻' },
      { pinyin: 'táng guǒ', hanzi: '糖果' },
      { pinyin: 'yǐn liào', hanzi: '饮料' },
      { pinyin: 'mìàn tiáo', hanzi: '面条' },
      { pinyin: 'dòu jiǎng', hanzi: '豆浆' },
      { pinyin: 'huǒ tuǐ', hanzi: '火腿' },
      { pinyin: 'bào mǐ huā', hanzi: '爆米花' }
    ],
    environment: [
      { pinyin: 'chū kǒu', hanzi: '出口' },
      { pinyin: 'rù kǒu', hanzi: '入口' },
      { pinyin: 'dēng', hanzi: '灯' },
      { pinyin: 'qiáng', hanzi: '墙' },
      { pinyin: 'jià gé biāo qiān', hanzi: '价格标签' },
      { pinyin: 'cù xiāo pái', hanzi: '促销牌' },
      { pinyin: 'diàn tī', hanzi: '电梯' },
      { pinyin: 'zǒu láng', hanzi: '走廊' },
      { pinyin: 'dì bǎn', hanzi: '地板' },
      { pinyin: 'tiān huā bǎn', hanzi: '天花板' },
      { pinyin: 'shāng zhào', hanzi: '商品标签' },
      { pinyin: 'jià mìàn', hanzi: '价目表' },
      { pinyin: 'lán zi', hanzi: '篮子' },
      { pinyin: 'wú rén jié zhàn', hanzi: '无人结算台' },
      { pinyin: 'guǎng gào pái', hanzi: '广告牌' }
    ]
  },
  '医院': {
    core: [
      { pinyin: 'yī shēng', hanzi: '医生' },
      { pinyin: 'hù shi', hanzi: '护士' },
      { pinyin: 'bìng chuáng', hanzi: '病床' },
      { pinyin: 'tīng zhēn qì', hanzi: '听诊器' },
      { pinyin: 'guà hào tái', hanzi: '挂号台' },
      { pinyin: 'shǒu shù shì', hanzi: '手术室' },
      { pinyin: 'yào fáng', hanzi: '药房' },
      { pinyin: 'jí zhěn shì', hanzi: '急诊室' },
      { pinyin: 'yī yuàn dà lóu', hanzi: '医院大楼' },
      { pinyin: 'zhěn suǒ', hanzi: '诊所' }
    ],
    items: [
      { pinyin: 'yào píng', hanzi: '药瓶' },
      { pinyin: 'tǐ wēn jì', hanzi: '体温计' },
      { pinyin: 'zhēn tǒng', hanzi: '针筒' },
      { pinyin: 'kǒu zhào', hanzi: '口罩' },
      { pinyin: 'bìng lǐ běn', hanzi: '病历本' },
      { pinyin: 'yào piàn', hanzi: '药片' },
      { pinyin: 'xuè yā jì', hanzi: '血压计' },
      { pinyin: 'yī yuán fú', hanzi: '医院服' },
      { pinyin: 'miàn zhēn', hanzi: '棉签' },
      { pinyin: 'xiāo dú yè', hanzi: '消毒液' },
      { pinyin: 'yào shuǐ', hanzi: '药水' },
      { pinyin: 'jiāo bù', hanzi: '胶布' },
      { pinyin: 'shā bù', hanzi: '纱布' },
      { pinyin: 'xīn diàn tú', hanzi: '心电图' },
      { pinyin: 'CT jī', hanzi: 'CT机' },
      { pinyin: 'yào guì', hanzi: '药柜' },
      { pinyin: 'bēi zi', hanzi: '杯子' },
      { pinyin: 'xuè yè yì', hanzi: '血液仪' },
      { pinyin: 'jì zhēn pái', hanzi: '计诊牌' },
      { pinyin: 'yī zhù', hanzi: '医嘱' }
    ],
    environment: [
      { pinyin: 'zǒu láng', hanzi: '走廊' },
      { pinyin: 'mén', hanzi: '门' },
      { pinyin: 'chuāng', hanzi: '窗' },
      { pinyin: 'yǐ zi', hanzi: '椅子' },
      { pinyin: 'shū yè jià', hanzi: '输液架' },
      { pinyin: 'guà hào chù', hanzi: '挂号处' },
      { pinyin: 'fù yín chù', hanzi: '复印处' },
      { pinyin: 'xǐ shǒu chí', hanzi: '洗手池' },
      { pinyin: 'dìng fēng jī', hanzi: '订风记' },
      { pinyin: 'ān jìng pái', hanzi: '安静牌' },
      { pinyin: 'jí jiù zhǐ shì', hanzi: '急救标识' },
      { pinyin: 'wèi shēng jiān', hanzi: '卫生间' },
      { pinyin: 'yī shēng zhào piàn', hanzi: '医生照片' },
      { pinyin: 'bìng fáng', hanzi: '病房' },
      { pinyin: 'hù shì zhàn tái', hanzi: '护士站台' }
    ]
  },
  '公园': {
    core: [
      { pinyin: 'huá tī', hanzi: '滑梯' },
      { pinyin: 'qiū qiān', hanzi: '秋千' },
      { pinyin: 'cháng yǐ', hanzi: '长椅' },
      { pinyin: 'shù mù', hanzi: '树木' },
      { pinyin: 'cǎo píng', hanzi: '草坪' },
      { pinyin: 'shā fā', hanzi: '沙坑' },
      { pinyin: 'pān pá jià', hanzi: '攀爬架' },
      { pinyin: 'zhuàn shēn', hanzi: '转盘' },
      { pinyin: 'tī qiú jià', hanzi: '踢球架' },
      { pinyin: 'yóu lè qū', hanzi: '游乐区' }
    ],
    items: [
      { pinyin: 'qì qiú', hanzi: '气球' },
      { pinyin: 'fēng zheng', hanzi: '风筝' },
      { pinyin: 'wán jù', hanzi: '玩具' },
      { pinyin: 'shuǐ hú', hanzi: '水壶' },
      { pinyin: 'mào zi', hanzi: '帽子' },
      { pinyin: 'shū bāo', hanzi: '书包' },
      { pinyin: 'huā duǒ', hanzi: '花朵' },
      { pinyin: 'pí qiú', hanzi: '皮球' },
      { pinyin: 'mó gu', hanzi: '蘑菇' },
      { pinyin: 'bái tù', hanzi: '白兔' },
      { pinyin: 'hú dié', hanzi: '蝴蝶' },
      { pinyin: 'qīng tíng', hanzi: '蜻蜓' },
      { pinyin: 'mián huā táng', hanzi: '棉花糖' },
      { pinyin: 'bào zhǐ', hanzi: '报纸' },
      { pinyin: 'xiàng jī', hanzi: '相机' },
      { pinyin: 'tài yáng jìng', hanzi: '太阳镜' },
      { pinyin: 'fān zi', hanzi: '扇子' },
      { pinyin: 'chē yào shi', hanzi: '车钥匙' },
      { pinyin: 'yǔ sǎn', hanzi: '雨伞' },
      { pinyin: 'yín liào', hanzi: '饮料' }
    ],
    environment: [
      { pinyin: 'xiǎo lù', hanzi: '小路' },
      { pinyin: 'lù dēng', hanzi: '路灯' },
      { pinyin: 'lā jī tǒng', hanzi: '垃圾桶' },
      { pinyin: 'zhǐ shì pái', hanzi: '指示牌' },
      { pinyin: 'liáng tíng', hanzi: '凉亭' },
      { pinyin: 'yú chí', hanzi: '鱼池' },
      { pinyin: 'xīn qīng', hanzi: '心情' },
      { pinyin: 'fá zì', hanzi: '伐子' },
      { pinyin: 'qiáo liáng', hanzi: '桥梁' },
      { pinyin: 'tái jiē', hanzi: '台阶' },
      { pinyin: 'cāo chǎng', hanzi: '操场' },
      { pinyin: 'shuǐ chí', hanzi: '水池' },
      { pinyin: 'xiān rén zhǎng', hanzi: '仙人掌' },
      { pinyin: 'yún cai', hanzi: '云彩' },
      { pinyin: 'shān pō', hanzi: '山坡' }
    ]
  },
  '学校': {
    core: [
      { pinyin: 'lǎo shī', hanzi: '老师' },
      { pinyin: 'jiǎng tái', hanzi: '讲台' },
      { pinyin: 'hēi bǎn', hanzi: '黑板' },
      { pinyin: 'kè zhuō', hanzi: '课桌' },
      { pinyin: 'yǐ zi', hanzi: '椅子' },
      { pinyin: 'jiào shì', hanzi: '教室' },
      { pinyin: 'tú shū guǎn', hanzi: '图书馆' },
      { pinyin: 'cāo chǎng', hanzi: '操场' },
      { pinyin: 'xiào zhǎng', hanzi: '校长' },
      { pinyin: 'tóng xué', hanzi: '同学' }
    ],
    items: [
      { pinyin: 'shū bāo', hanzi: '书包' },
      { pinyin: 'qiān bǐ', hanzi: '铅笔' },
      { pinyin: 'wén jù hé', hanzi: '文具盒' },
      { pinyin: 'shū', hanzi: '书' },
      { pinyin: 'běn zi', hanzi: '本子' },
      { pinyin: 'chǐ zi', hanzi: '尺子' },
      { pinyin: 'xiàng pí', hanzi: '橡皮' },
      { pinyin: 'zuò yè bù', hanzi: '作业本' },
      { pinyin: 'yán liào', hanzi: '颜料' },
      { pinyin: 'huà bǐ', hanzi: '画笔' },
      { pinyin: 'jiǎn dāo', hanzi: '剪刀' },
      { pinyin: 'jiǎo dāo', hanzi: '胶刀' },
      { pinyin: 'wéi jīn', hanzi: '围巾' },
      { pinyin: 'xié zi', hanzi: '鞋子' },
      { pinyin: 'yǔ sǎn', hanzi: '雨伞' },
      { pinyin: 'shuǐ bēi', hanzi: '水杯' },
      { pinyin: 'shuǐ hú', hanzi: '水壶' },
      { pinyin: 'cā zǐ', hanzi: '擦子' },
      { pinyin: 'yào shì', hanzi: '钥匙' },
      { pinyin: 'hóng lǐng jīn', hanzi: '红领巾' }
    ],
    environment: [
      { pinyin: 'jiào shì', hanzi: '教室' },
      { pinyin: 'chuāng hu', hanzi: '窗户' },
      { pinyin: 'mén', hanzi: '门' },
      { pinyin: 'qiáng bì', hanzi: '墙壁' },
      { pinyin: 'guāng', hanzi: '光' },
      { pinyin: 'xué xiào mén', hanzi: '学校门' },
      { pinyin: 'xiào qí', hanzi: '校旗' },
      { pinyin: 'guó qí', hanzi: '国旗' },
      { pinyin: 'guǎng bō zhàn', hanzi: '广播站' },
      { pinyin: 'xué shēng zhào piàn', hanzi: '学生照片' },
      { pinyin: 'kè chéng biǎo', hanzi: '课程表' },
      { pinyin: 'zuò yè zhǎn shì', hanzi: '作业展示' },
      { pinyin: 'tí shì pái', hanzi: '提示牌' },
      { pinyin: 'hǎi bào', hanzi: '海报' },
      { pinyin: 'jiān yì', hanzi: '标语' }
    ]
  },
  '动物园': {
    core: [
      { pinyin: 'lǎo hǔ', hanzi: '老虎' },
      { pinyin: 'dà xiàng', hanzi: '大象' },
      { pinyin: 'hóu zi', hanzi: '猴子' },
      { pinyin: 'niǎo lóng', hanzi: '鸟笼' },
      { pinyin: 'sī lóng', hanzi: '狮笼' },
      { pinyin: 'cháng jǐng lù', hanzi: '长颈鹿' },
      { pinyin: 'xìng xing', hanzi: '猩猩' },
      { pinyin: 'bàntiān é', hanzi: '半天鹅' },
      { pinyin: 'xióng māo', hanzi: '熊猫' },
      { pinyin: 'dòng wù yuán', hanzi: '动物园' }
    ],
    items: [
      { pinyin: 'xiàng jī', hanzi: '相机' },
      { pinyin: 'mào zi', hanzi: '帽子' },
      { pinyin: 'yǔ sǎn', hanzi: '雨伞' },
      { pinyin: 'di tú', hanzi: '地图' },
      { pinyin: 'shuǐ píng', hanzi: '水瓶' },
      { pinyin: 'wéi lán', hanzi: '围栏' },
      { pinyin: 'kǎo ròu', hanzi: '烤肉' },
      { pinyin: 'qì shuǐ', hanzi: '汽水' },
      { pinyin: 'bào zhǐ', hanzi: '报纸' },
      { pinyin: 'mào zi', hanzi: '帽子' },
      { pinyin: 'yǔ sǎn', hanzi: '雨伞' },
      { pinyin: 'di tú', hanzi: '地图' },
      { pinyin: 'shū bāo', hanzi: '书包' },
      { pinyin: 'yín liào', hanzi: '饮料' },
      { pinyin: 'bǐng gān', hanzi: '饼干' },
      { pinyin: 'guǒ zhī', hanzi: '果汁' },
      { pinyin: 'miàn bāo', hanzi: '面包' },
      { pinyin: 'táng guǒ', hanzi: '糖果' },
      { pinyin: 'yào dài', hanzi: '药袋' },
      { pinyin: 'cān jīn zhǐ', hanzi: '餐巾纸' }
    ],
    environment: [
      { pinyin: 'lán zi', hanzi: '栏子' },
      { pinyin: 'lù pái', hanzi: '路牌' },
      { pinyin: 'zhǐ shì pái', hanzi: '指示牌' },
      { pinyin: 'shù mù', hanzi: '树木' },
      { pinyin: 'cǎo dì', hanzi: '草地' },
      { pinyin: 'xiǎo lù', hanzi: '小路' },
      { pinyin: 'qiáo', hanzi: '桥' },
      { pinyin: 'shān pō', hanzi: '山坡' },
      { pinyin: 'shuǐ chí', hanzi: '水池' },
      { pinyin: 'dòng wù biāo pái', hanzi: '动物标牌' },
      { pinyin: 'xíng rén dào', hanzi: '行入道' },
      { pinyin: 'xiū xi dēng', hanzi: '休息凳' },
      { pinyin: 'cè suǒ', hanzi: '厕所' },
      { pinyin: 'fú shǒu chí', hanzi: '扶水池' },
      { pinyin: 'kòng dì', hanzi: '空地' }
    ]
  },
  '图书馆': {
    core: [
      { pinyin: 'tú shū', hanzi: '图书' },
      { pinyin: 'shū jià', hanzi: '书架' },
      { pinyin: 'guǎn lǐ yuán', hanzi: '管理员' },
      { pinyin: 'yuè lǎn shì', hanzi: '阅览室' },
      { pinyin: 'jiè shū tái', hanzi: '借书台' },
      { pinyin: 'shū zhuō', hanzi: '书桌' },
      { pinyin: 'tú shū guǎn', hanzi: '图书馆' },
      { pinyin: 'cān kǎo shū', hanzi: '参考书' },
      { pinyin: 'bào kān', hanzi: '报刊' },
      { pinyin: 'diàn nǎo', hanzi: '电脑' }
    ],
    items: [
      { pinyin: 'shū', hanzi: '书' },
      { pinyin: 'zá zhì', hanzi: '杂志' },
      { pinyin: 'bào zhǐ', hanzi: '报纸' },
      { pinyin: 'qiān bǐ', hanzi: '铅笔' },
      { pinyin: 'jì shì bù', hanzi: '记事本' },
      { pinyin: 'shū qiān', hanzi: '书签' },
      { pinyin: 'shū bāo', hanzi: '书包' },
      { pinyin: 'běn zi', hanzi: '本子' },
      { pinyin: 'chǐ zi', hanzi: '尺子' },
      { pinyin: 'xiàng pí', hanzi: '橡皮' },
      { pinyin: 'wén jù hé', hanzi: '文具盒' },
      { pinyin: 'jiǎn dāo', hanzi: '剪刀' },
      { pinyin: 'jiāo shuǐ', hanzi: '胶水' },
      { pinyin: 'shuǐ bǐ', hanzi: '水笔' },
      { pinyin: 'yuán zhū bǐ', hanzi: '圆珠笔' },
      { pinyin: 'mào bǐ', hanzi: '毛笔' },
      { pinyin: 'yán liào', hanzi: '颜料' },
      { pinyin: 'huà bǐ', hanzi: '画笔' },
      { pinyin: 'cā zǐ', hanzi: '擦子' },
      { pinyin: 'dìng shū jī', hanzi: '钉书机' }
    ],
    environment: [
      { pinyin: 'zhuō zi', hanzi: '桌子' },
      { pinyin: 'yǐ zi', hanzi: '椅子' },
      { pinyin: 'dēng', hanzi: '灯' },
      { pinyin: 'qiáng', hanzi: '墙' },
      { pinyin: 'bō lí', hanzi: '玻璃' },
      { pinyin: 'di miàn', hanzi: '地面' },
      { pinyin: 'tiān huā bǎn', hanzi: '天花板' },
      { pinyin: 'mén', hanzi: '门' },
      { pinyin: 'chuāng', hanzi: '窗' },
      { pinyin: 'fú shǒu', hanzi: '扶手' },
      { pinyin: 'tái jiē', hanzi: '台阶' },
      { pinyin: 'xíng zǒu dào', hanzi: '行止道' },
      { pinyin: 'cè suǒ', hanzi: '厕所' },
      { pinyin: 'xiū xì qū', hanzi: '休息区' },
      { pinyin: 'guāng gào pái', hanzi: '广告牌' }
    ]
  },
  'default': {
    core: [
      { pinyin: 'rén wù', hanzi: '人物' },
      { pinyin: 'shè shī', hanzi: '设施' },
      { pinyin: 'jiàn zhù', hanzi: '建筑' },
      { pinyin: 'gōng jù', hanzi: '工具' },
      { pinyin: 'zhuāng shì', hanzi: '装饰' },
      { pinyin: 'huán jìng', hanzi: '环境' },
      { pinyin: 'wù tǐ', hanzi: '物体' },
      { pinyin: 'dōng xi', hanzi: '东西' },
      { pinyin: 'qì jù', hanzi: '器具' },
      { pinyin: 'jié gòu', hanzi: '结构' }
    ],
    items: [
      { pinyin: 'wù pǐn yī', hanzi: '物品一' },
      { pinyin: 'wù pǐn èr', hanzi: '物品二' },
      { pinyin: 'wù pǐn sān', hanzi: '物品三' },
      { pinyin: 'wù pǐn sì', hanzi: '物品四' },
      { pinyin: 'wù pǐn wǔ', hanzi: '物品五' },
      { pinyin: 'wù pǐn liù', hanzi: '物品六' },
      { pinyin: 'wù pǐn qī', hanzi: '物品七' },
      { pinyin: 'wù pǐn bā', hanzi: '物品八' },
      { pinyin: 'wù pǐn jiǔ', hanzi: '物品九' },
      { pinyin: 'wù pǐn shí', hanzi: '物品十' }
    ],
    environment: [
      { pinyin: 'huán jìng yī', hanzi: '环境一' },
      { pinyin: 'huán jìng èr', hanzi: '环境二' },
      { pinyin: 'huán jìng sān', hanzi: '环境三' },
      { pinyin: 'huán jìng sì', hanzi: '环境四' },
      { pinyin: 'huán jìng wǔ', hanzi: '环境五' },
      { pinyin: 'huán jìng liù', hanzi: '环境六' },
      { pinyin: 'huán jìng qī', hanzi: '环境七' },
      { pinyin: 'huán jìng bā', hanzi: '环境八' },
      { pinyin: 'huán jìng jiǔ', hanzi: '环境九' },
      { pinyin: 'huán jìng shí', hanzi: '环境十' }
    ]
  }
};

// 随机选择工具函数
function randomSelect(array, count) {
  const shuffled = [...array].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, array.length));
}

/**
 * 匹配词汇库
 * @param {string} theme - 用户输入的主题/场景
 * @returns {object} 匹配到的词汇对象
 */
function matchVocabulary(theme) {
  // 精确匹配
  if (vocabularyDB[theme]) {
    return vocabularyDB[theme];
  }

  // 模糊匹配（包含关键词）
  const matchedKey = Object.keys(vocabularyDB).find(key =>
    key !== 'default' && (theme.includes(key) || key.includes(theme))
  );

  return matchedKey ? vocabularyDB[matchedKey] : vocabularyDB['default'];
}

/**
 * 生成完整的AI绘图提示词
 * @param {string} theme - 主题/场景
 * @param {string} title - 大标题
 * @param {object} vocabulary - 词汇对象
 * @returns {string} 完整的提示词
 */
function generatePrompt(theme, title, vocabulary) {
  // 随机选择词汇（每次选一部分）
  const selectedCore = randomSelect(vocabulary.core, 5);  // 核心词汇选5个
  const selectedItems = randomSelect(vocabulary.items, 8); // 物品词汇选8个
  const selectedEnv = randomSelect(vocabulary.environment, 5); // 环境词汇选5个

  // 格式化词汇为字符串
  const coreList = selectedCore.map(v => `${v.pinyin} ${v.hanzi}`).join(', ');
  const itemsList = selectedItems.map(v => `${v.pinyin} ${v.hanzi}`).join(', ');
  const envList = selectedEnv.map(v => `${v.pinyin} ${v.hanzi}`).join(', ');

  return `请生成一张儿童识字小报《${theme}》，竖版 A4，学习小报版式，适合 5–9 岁孩子 认字与看图识物。

# 一、小报标题区（顶部）

**顶部居中大标题**：《${title}》
* **风格**：十字小报 / 儿童学习报感
* **文本要求**：大字、醒目、卡通手写体、彩色描边
* **装饰**：周围添加与 ${theme} 相关的贴纸风装饰，颜色鲜艳

# 二、小报主体（中间主画面）

画面中心是一幅 **卡通插画风的「${theme}」场景**：
* **整体气氛**：明亮、温暖、积极
* **构图**：物体边界清晰，方便对应文字，不要过于拥挤。

**场景分区与核心内容**
1.  **核心区域 A（主要对象）**：表现 ${theme} 的核心活动。
2.  **核心区域 B（配套设施）**：展示相关的工具或物品。
3.  **核心区域 C（环境背景）**：体现环境特征（如墙面、指示牌等）。

**主题人物**
* **角色**：1 位可爱卡通人物（职业/身份：与 ${theme} 匹配）。
* **动作**：正在进行与场景相关的自然互动。

# 三、必画物体与识字清单

**请务必在画面中清晰绘制以下物体，并为其预留贴标签的位置：**

**1. 核心角色与设施：**
${coreList}

**2. 常见物品/工具：**
${itemsList}

**3. 环境与装饰：**
${envList}

*(注意：画面中的物体数量不限于此，但以上列表必须作为重点描绘对象)*

# 四、识字标注规则

对上述清单中的物体，贴上中文识字标签：
* **格式**：两行制（第一行拼音带声调，第二行简体汉字）。
* **样式**：彩色小贴纸风格，白底黑字或深色字，清晰可读。
* **排版**：标签靠近对应的物体，不遮挡主体。

# 五、画风参数
* **风格**：儿童绘本风 + 识字小报风
* **色彩**：高饱和、明快、温暖 (High Saturation, Warm Tone)
* **质量**：8k resolution, high detail, vector illustration style, clean lines.`;
}

// API: 获取主题对应的词汇
app.get('/api/vocabulary/:theme', (req, res) => {
  try {
    const { theme } = req.params;
    const vocabulary = matchVocabulary(theme);
    res.json({ theme, vocabulary });
  } catch (error) {
    console.error('获取词汇失败:', error.message);
    res.status(500).json({ error: '获取词汇失败' });
  }
});

// API: 创建生成任务
app.post('/api/generate', async (req, res) => {
  try {
    const { theme, title, apiKey, aspectRatio = '3:4', selectedVocabulary } = req.body;

    if (!apiKey) {
      return res.status(400).json({ error: '请提供API密钥' });
    }

    if (!theme || !title) {
      return res.status(400).json({ error: '请提供主题和标题' });
    }

    // 如果前端传了选择的词汇，使用前端选择的词汇，否则使用随机词汇
    let vocabulary;
    if (selectedVocabulary && selectedVocabulary.length > 0) {
      // 使用前端选择的词汇
      vocabulary = {
        core: selectedVocabulary.filter(v => v.category === 'core').map(v => ({ pinyin: v.pinyin, hanzi: v.hanzi })),
        items: selectedVocabulary.filter(v => v.category === 'items').map(v => ({ pinyin: v.pinyin, hanzi: v.hanzi })),
        environment: selectedVocabulary.filter(v => v.category === 'environment').map(v => ({ pinyin: v.pinyin, hanzi: v.hanzi }))
      };
      // 如果某个分类为空，使用默认词汇填充
      const baseVocabulary = matchVocabulary(theme);
      if (vocabulary.core.length === 0) vocabulary.core = randomSelect(baseVocabulary.core, 5);
      if (vocabulary.items.length === 0) vocabulary.items = randomSelect(baseVocabulary.items, 8);
      if (vocabulary.environment.length === 0) vocabulary.environment = randomSelect(baseVocabulary.environment, 5);
    } else {
      // 没有选择词汇，使用随机词汇
      vocabulary = matchVocabulary(theme);
    }

    // 生成提示词
    const prompt = generatePrompt(theme, title, vocabulary);

    // 调用Nano Banana Pro API
    const response = await axios.post(
      'https://api.kie.ai/api/v1/jobs/createTask',
      {
        model: 'nano-banana-pro',
        input: {
          prompt,
          aspect_ratio: aspectRatio,
          resolution: '2K',
          output_format: 'png'
        }
      },
      {
        headers: { Authorization: `Bearer ${apiKey}` }
      }
    );

    res.json({
      taskId: response.data.data.taskId,
      prompt: prompt
    });
  } catch (error) {
    console.error('创建任务失败:', error.response?.data || error.message);
    res.status(error.response?.status || 500).json({
      error: error.response?.data?.msg || '创建任务失败',
      details: error.message
    });
  }
});

// API: 代理下载图片（解决CORS问题）
app.get('/api/proxy-download', async (req, res) => {
  try {
    const { url } = req.query;
    if (!url) {
      return res.status(400).json({ error: '请提供图片URL' });
    }

    const response = await axios.get(url, { responseType: 'arraybuffer' });
    const contentType = response.headers['content-type'] || 'image/png';

    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="识字小报_${Date.now()}.png"`);
    res.send(response.data);
  } catch (error) {
    console.error('代理下载失败:', error.message);
    res.status(500).json({ error: '下载失败' });
  }
});

// API: 查询任务状态
app.get('/api/status/:taskId', async (req, res) => {
  try {
    const { taskId } = req.params;
    const { apiKey } = req.query;

    if (!apiKey) {
      return res.status(400).json({ error: '请提供API密钥' });
    }

    const response = await axios.get(
      `https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${taskId}`,
      {
        headers: { Authorization: `Bearer ${apiKey}` }
      }
    );

    res.json(response.data);
  } catch (error) {
    console.error('查询任务失败:', error.response?.data || error.message);
    res.status(error.response?.status || 500).json({
      error: error.response?.data?.msg || '查询任务失败',
      details: error.message
    });
  }
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`\n========================================`);
  console.log(`  儿童识字小报生成器已启动`);
  console.log(`  访问地址: http://localhost:${PORT}`);
  console.log(`========================================\n`);
});
