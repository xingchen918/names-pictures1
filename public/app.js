// 全局变量
let currentImageUrl = '';
let pollTimer = null;
let currentVocabulary = null; // 当前加载的词汇数据

/**
 * 词汇管理相关函数
 */

/**
 * 加载并显示主题对应的词汇
 * @param {string} theme - 主题名称
 */
async function loadVocabulary(theme) {
  const vocabularySection = document.getElementById('vocabularySection');
  const vocabularyGroups = document.getElementById('vocabularyGroups');

  if (!theme || theme === 'custom') {
    vocabularySection.style.display = 'none';
    currentVocabulary = null;
    return;
  }

  try {
    const response = await fetch(`/api/vocabulary/${encodeURIComponent(theme)}`);
    if (!response.ok) {
      throw new Error('获取词汇失败');
    }

    const data = await response.json();
    currentVocabulary = data.vocabulary;

    // 渲染词汇列表
    renderVocabulary(currentVocabulary);

    // 显示词汇选择区域
    vocabularySection.style.display = 'block';

  } catch (error) {
    console.error('加载词汇失败:', error);
    vocabularySection.style.display = 'none';
  }
}

/**
 * 渲染词汇列表
 * @param {object} vocabulary - 词汇对象
 */
function renderVocabulary(vocabulary) {
  const vocabularyGroups = document.getElementById('vocabularyGroups');
  vocabularyGroups.innerHTML = '';

  const groupTitles = {
    core: '核心角色与设施',
    items: '常见物品/工具',
    environment: '环境与装饰'
  };

  for (const [category, items] of Object.entries(vocabulary)) {
    if (!Array.isArray(items) || items.length === 0) continue;

    const groupDiv = document.createElement('div');
    groupDiv.className = 'vocabulary-group';

    const titleDiv = document.createElement('div');
    titleDiv.className = 'vocabulary-group-title';
    titleDiv.textContent = groupTitles[category] || category;
    groupDiv.appendChild(titleDiv);

    const itemsDiv = document.createElement('div');
    itemsDiv.className = 'vocabulary-items';

    items.forEach((item, index) => {
      const itemDiv = document.createElement('div');
      itemDiv.className = 'vocabulary-item';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.id = `vocab-${category}-${index}`;
      checkbox.dataset.category = category;
      checkbox.dataset.pinyin = item.pinyin;
      checkbox.dataset.hanzi = item.hanzi;
      checkbox.addEventListener('change', updateSelectedCount);

      const labelDiv = document.createElement('div');
      labelDiv.className = 'vocabulary-item-label';
      labelDiv.innerHTML = `${item.hanzi}<span class="pinyin">${item.pinyin}</span>`;

      // 点击整行也能切换复选框
      itemDiv.addEventListener('click', (e) => {
        if (e.target !== checkbox) {
          checkbox.checked = !checkbox.checked;
          updateSelectedCount();
        }
      });

      itemDiv.appendChild(checkbox);
      itemDiv.appendChild(labelDiv);
      itemsDiv.appendChild(itemDiv);
    });

    groupDiv.appendChild(itemsDiv);
    vocabularyGroups.appendChild(groupDiv);
  }

  updateSelectedCount();
}

/**
 * 更新已选择词汇数量
 */
function updateSelectedCount() {
  const checkboxes = document.querySelectorAll('#vocabularyGroups input[type="checkbox"]');
  const checkedCount = Array.from(checkboxes).filter(cb => cb.checked).length;
  document.getElementById('selectedCount').textContent = checkedCount;
}

/**
 * 获取选中的词汇列表
 * @returns {Array} 选中的词汇数组
 */
function getSelectedVocabulary() {
  const checkboxes = document.querySelectorAll('#vocabularyGroups input[type="checkbox"]:checked');
  return Array.from(checkboxes).map(cb => ({
    category: cb.dataset.category,
    pinyin: cb.dataset.pinyin,
    hanzi: cb.dataset.hanzi
  }));
}

/**
 * 全选词汇
 */
function selectAllVocabulary() {
  const checkboxes = document.querySelectorAll('#vocabularyGroups input[type="checkbox"]');
  checkboxes.forEach(cb => cb.checked = true);
  updateSelectedCount();
}

/**
 * 清空选择
 */
function clearAllVocabulary() {
  const checkboxes = document.querySelectorAll('#vocabularyGroups input[type="checkbox"]');
  checkboxes.forEach(cb => cb.checked = false);
  updateSelectedCount();
}

/**
 * 随机选择词汇
 */
function randomSelectVocabulary() {
  clearAllVocabulary();

  const checkboxes = document.querySelectorAll('#vocabularyGroups input[type="checkbox"]');
  const categoryGroups = {
    core: [],
    items: [],
    environment: []
  };

  // 按分类分组
  checkboxes.forEach(cb => {
    const category = cb.dataset.category;
    if (categoryGroups[category]) {
      categoryGroups[category].push(cb);
    }
  });

  // 每个分类随机选择一些
  const randomCount = { core: 5, items: 8, environment: 5 };

  for (const [category, boxes] of Object.entries(categoryGroups)) {
    const count = Math.min(randomCount[category] || 5, boxes.length);
    const shuffled = boxes.sort(() => Math.random() - 0.5);
    for (let i = 0; i < count; i++) {
      shuffled[i].checked = true;
    }
  }

  updateSelectedCount();
}

/**
 * 显示错误信息
 * @param {string} message - 错误消息
 */
function showError(message) {
  const errorSection = document.getElementById('errorSection');
  const errorText = document.getElementById('errorText');
  errorText.textContent = message;
  errorSection.style.display = 'block';
  hideProgress();
}

/**
 * 隐藏错误信息
 */
function hideError() {
  const errorSection = document.getElementById('errorSection');
  errorSection.style.display = 'none';
}

/**
 * 显示进度区域
 */
function showProgress() {
  document.getElementById('progressSection').style.display = 'block';
  document.getElementById('resultSection').style.display = 'none';
  document.getElementById('generateBtn').disabled = true;
  updateProgress(0);
}

/**
 * 隐藏进度区域
 */
function hideProgress() {
  document.getElementById('progressSection').style.display = 'none';
  document.getElementById('generateBtn').disabled = false;
}

/**
 * 更新进度显示
 * @param {string} status - 状态文字
 */
function updateStatus(status) {
  const statusText = document.getElementById('statusText');

  const statusMap = {
    'waiting': '正在生成中，请稍候...',
    'processing': 'AI正在绘制中...',
    'success': '生成完成！',
    'fail': '生成失败'
  };

  statusText.textContent = statusMap[status] || status;

  // 更新进度条动画
  if (status === 'waiting') {
    updateProgress(20);
  } else if (status === 'processing') {
    updateProgress(50);
  } else if (status === 'success') {
    updateProgress(100);
  }
}

/**
 * 更新进度条
 * @param {number} percent - 百分比
 */
function updateProgress(percent) {
  const progressFill = document.getElementById('progressFill');
  progressFill.style.width = percent + '%';
}

/**
 * 显示结果
 * @param {string} imageUrl - 图片URL
 */
function showResult(imageUrl) {
  currentImageUrl = imageUrl;

  const resultImage = document.getElementById('resultImage');
  resultImage.src = imageUrl;

  hideProgress();
  document.getElementById('resultSection').style.display = 'block';
}

/**
 * 生成小报主函数
 */
async function generateNewspaper() {
  const apiKey = document.getElementById('apiKey').value.trim();
  const theme = document.getElementById('theme').value.trim();
  const title = document.getElementById('title').value.trim();
  const aspectRatio = document.getElementById('aspectRatio').value;
  const selectedVocabulary = getSelectedVocabulary();

  // 验证输入
  if (!apiKey) {
    showError('请输入API密钥');
    return;
  }

  if (!theme) {
    showError('请输入主题/场景');
    return;
  }

  if (!title) {
    showError('请输入大标题');
    return;
  }

  hideError();
  showProgress();

  try {
    // 创建任务
    updateStatus('waiting');
    const createResponse = await fetch('/api/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ theme, title, apiKey, aspectRatio, selectedVocabulary })
    });

    if (!createResponse.ok) {
      const errorData = await createResponse.json();
      throw new Error(errorData.error || '创建任务失败');
    }

    const { taskId } = await createResponse.json();

    // 轮询任务状态
    await pollTaskStatus(taskId, apiKey);

  } catch (error) {
    console.error('生成失败:', error);
    showError('生成失败：' + error.message);
  }
}

/**
 * 轮询任务状态
 * @param {string} taskId - 任务ID
 * @param {string} apiKey - API密钥
 */
async function pollTaskStatus(taskId, apiKey) {
  const maxAttempts = 60; // 最多查询2分钟（2秒间隔）
  let attempts = 0;

  const poll = async () => {
    attempts++;

    try {
      const response = await fetch(`/api/status/${taskId}?apiKey=${apiKey}`);

      if (!response.ok) {
        throw new Error('查询任务状态失败');
      }

      const data = await response.json();
      const state = data.data.state;

      updateStatus(state);

      if (state === 'success') {
        const result = JSON.parse(data.data.resultJson);
        showResult(result.resultUrls[0]);
      } else if (state === 'fail') {
        throw new Error(data.data.failMsg || '生成失败');
      } else if (attempts < maxAttempts) {
        // 继续轮询
        pollTimer = setTimeout(poll, 2000);
      } else {
        throw new Error('生成超时，请稍后重试');
      }
    } catch (error) {
      throw error;
    }
  };

  await poll();
}

/**
 * 下载图片
 */
async function downloadImage() {
  if (!currentImageUrl) {
    showError('没有可下载的图片');
    return;
  }

  try {
    // 通过后端代理下载，避免CORS问题
    const response = await fetch(`/api/proxy-download?url=${encodeURIComponent(currentImageUrl)}`);

    if (!response.ok) {
      throw new Error('下载失败');
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '识字小报_' + new Date().getTime() + '.png';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  } catch (error) {
    console.error('下载失败:', error);
    showError('下载失败：' + error.message);
  }
}

/**
 * 重置表单
 */
function resetForm() {
  hideError();
  document.getElementById('resultSection').style.display = 'none';
  currentImageUrl = '';

  if (pollTimer) {
    clearTimeout(pollTimer);
    pollTimer = null;
  }
}

// 页面加载时检查本地存储的API密钥
document.addEventListener('DOMContentLoaded', () => {
  const savedApiKey = localStorage.getItem('nanoBananaApiKey');
  if (savedApiKey) {
    document.getElementById('apiKey').value = savedApiKey;
  }

  // API密钥输入框变化时保存到本地存储
  document.getElementById('apiKey').addEventListener('input', (e) => {
    localStorage.setItem('nanoBananaApiKey', e.target.value);
  });

  // 主题选择下拉框事件
  const themeSelect = document.getElementById('themeSelect');
  const themeInput = document.getElementById('theme');

  themeSelect.addEventListener('change', async (e) => {
    if (e.target.value === 'custom') {
      // 显示自定义输入框
      themeInput.style.display = 'block';
      themeInput.value = '';
      themeInput.focus();
      // 隐藏词汇选择区域
      document.getElementById('vocabularySection').style.display = 'none';
    } else {
      // 隐藏自定义输入框，使用选择的主题
      themeInput.style.display = 'none';
      themeInput.value = e.target.value;
      // 加载该主题的词汇
      await loadVocabulary(e.target.value);
    }
  });

  // 词汇按钮事件
  document.getElementById('selectAllBtn').addEventListener('click', selectAllVocabulary);
  document.getElementById('clearAllBtn').addEventListener('click', clearAllVocabulary);
  document.getElementById('randomSelectBtn').addEventListener('click', randomSelectVocabulary);

  // 初始化：默认选择"超市"并加载词汇
  themeInput.value = '超市';
  loadVocabulary('超市');
});

// 页面卸载时清理定时器
window.addEventListener('beforeunload', () => {
  if (pollTimer) {
    clearTimeout(pollTimer);
  }
});
