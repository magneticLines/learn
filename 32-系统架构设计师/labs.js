// 在课文的算例旁试算。不开启脚本时，仍可直接阅读推导和答案。
const exercises = {
  perf: {
    title: '试算稳态平均并发量',
    fields: [['完成速率（条/秒）', 40], ['平均停留（毫秒）', 250]],
    solve: (rate, ms) => '平均在途 ' + Number((rate * ms / 1000).toFixed(5)) + ' 条。停留时间按秒代入公式。'
  },
  reliability: {
    title: '试算任务时间变化对可靠度的影响',
    fields: [['每小时失效率', 0.001], ['连续运行（小时）', 100]],
    solve: (rate, hours) => {
      const percent = Math.exp(-rate * hours) * 100;
      const shown = percent < 0.0001 ? '低于 0.0001' : '约为 ' + percent.toFixed(4);
      return '在恒定失效率假设下，任务期间无失效的概率' + shown + '%。';
    }
  },
  replicas: {
    title: '试算交班流量与发布时的连接预算',
    fields: [['峰值（次/秒）', 720, 1, 1], ['冗余实例', 1, 0, 1], ['发布新增实例', 2, 0, 1]],
    solve: (peak, spare, extra) => {
      const needed = Math.ceil(peak / 90);
      const total = needed + spare + extra;
      const poolSize = Math.floor(120 / total);
      return '基础需求 ' + needed + ' 个，发布期间共 ' + total + ' 个。' +
        (poolSize ? '均分后每实例最多 ' + poolSize + ' 个数据库连接。' : '连接不足，无法给每个实例分配一个连接。');
    }
  }
};

for (const lab of document.querySelectorAll('[data-lab]')) {
  const { title, fields, solve } = exercises[lab.dataset.lab];
  const heading = document.createElement('strong');
  heading.textContent = title;
  lab.append(heading, document.createElement('br'));
  const inputs = fields.map(([text, start, min = 0, step = 'any']) => {
    const input = document.createElement('input');
    Object.assign(input, { type: 'number', min, max: 1e9, step, required: true, value: start });
    const label = document.createElement('label');
    label.append(text, input);
    lab.append(label);
    return input;
  });
  const output = document.createElement('output');
  function calculate() {
    const invalid = inputs.find(input => !input.validity.valid);
    output.value = invalid ? invalid.validationMessage : solve(...inputs.map(input => input.valueAsNumber));
  }
  const reset = document.createElement('button');
  reset.type = 'button';
  reset.textContent = '还原题设';
  reset.addEventListener('click', () => {
    inputs.forEach((input, i) => { input.value = fields[i][1]; });
    calculate();
  });
  lab.append(reset, output);
  lab.addEventListener('input', calculate);
  calculate();
}
