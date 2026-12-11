/* ==========================================================================
   SLIDES DATA & INTERACTIVE CONTENT
   Audience: 2025级计算机专业本科生 (当前2026年12月 · 大二上学期)
   Speaker: 机器人硬件与嵌入式一线工程师
   Duration: 90 分钟 (22 页)
   ========================================================================== */

window.INTERACTIVE_DATA = {
  // Slide 6: 4-Layer Robot Architecture Explorer
  archLayers: [
    {
      id: "brain",
      badge: "L4",
      name: "大脑与眼睛 · 感知 / 决策 / 规划",
      sub: "环境理解、任务拆解、空间定位、视觉-语言-动作推理",
      freq: "1 – 30 Hz",
      latency: "30ms – 500ms",
      compute: "Jetson Orin / RK3588 / x86 工控机",
      os: "Ubuntu Linux + CUDA / TensorRT",
      protocols: "USB3 / MIPI-CSI / 千兆网 / ROS 2",
      csRole: "视觉感知、SLAM、端侧模型量化部署、系统状态机与任务调度",
      bullets: [
        "<strong>传统空间智能</strong>：激光/视觉 SLAM、点云建图、Nav2 路径规划与动态避障。",
        "<strong>具身智能前沿</strong>：VLM/VLA 模型、模仿学习（ACT / Diffusion Policy），负责泛化理解。",
        "<strong>硬件约束现实</strong>：边缘算力、功耗和显存都有限，<strong>跑得快、不掉帧</strong>比单看论文指标更重要。"
      ]
    },
    {
      id: "nerve",
      badge: "L3",
      name: "神经网络 · 中间件与通信总线",
      sub: "连接大小脑的高速确定性数据通道与时间同步机制",
      freq: "100 Hz – 4 kHz",
      latency: "< 1ms（硬同步）",
      compute: "交换芯片 / EtherCAT 主站 / CAN 控制器",
      os: "Linux RT / DDS / 零拷贝共享内存",
      protocols: "EtherCAT / CAN-FD / Ethernet / ROS 2 DDS",
      csRole: "通信协议栈、零拷贝 IPC、高精度时钟同步（PTP/DC）、链路丢帧排错",
      bullets: [
        "<strong>ROS 2 (DDS)</strong>：解决进程间/多机间标准化通信，但默认配置在大图传输时拷贝开销巨大。",
        "<strong>工业硬总线</strong>：<strong>CAN-FD</strong>（抗干扰强、关节标配）与 <strong>EtherCAT</strong>（亚微秒级分布时钟同步，人形与协作臂核心）。",
        "<strong>极易踩坑</strong>：时间同步没做好，相机和 IMU 差 20ms，上层建图和控制全盘崩溃。"
      ]
    },
    {
      id: "cerebellum",
      badge: "L2",
      name: "小脑 · 实时运动控制与嵌入式系统",
      sub: "决定机器人站不站得稳、动得顺不顺滑的核心实时层",
      freq: "500 Hz – 20 kHz",
      latency: "< 50 μs 抖动",
      compute: "STM32H7 / NXP i.MX RT / TI C2000 / RT-Linux",
      os: "FreeRTOS / Zephyr / Bare-Metal / PREEMPT_RT",
      protocols: "SPI / DMA / 硬件定时器中断 / PWM",
      csRole: "实时固件架构、RTOS 任务调度、C++ 低延迟控制工程、硬件在环测试（HIL）",
      bullets: [
        "<strong>分层闭环</strong>：位置/力矩环（1kHz）→ 速度环 → 电机电流环 FOC（20kHz），每微秒都算数。",
        "<strong>硬实时要求</strong>：普通操作系统的调度延迟和 GC 停顿会直接导致控制发散、机械抖动甚至炸机。",
        "<strong>CS 核心战场</strong>：中断、DMA、无锁队列、内存对齐、状态机，全是《操作系统》与《计组》的实战化。"
      ]
    },
    {
      id: "body",
      badge: "L1",
      name: "躯干与五官 · 本体、执行器与电源安全",
      sub: "所有代码最终落地的物理边界：力、电、热与安全",
      freq: "连续物理世界",
      latency: "物理响应 & 硬件级保护",
      compute: "驱动板 / BMS / 安全继电器 / 传感器模组",
      os: "硬件电路 + 底层安全固件",
      protocols: "模拟信号 / 编码器 ABZ / BiSS-C / I2C",
      csRole: "读懂原理图与芯片手册、看懂电气与机械限位、编写硬件安全看门狗与故障自检",
      bullets: [
        "<strong>核心执行器</strong>：无刷电机 + 减速器 + 绝对值编码器 + 驱动器组成“机器人关节”。",
        "<strong>多维传感</strong>：IMU、力/力矩传感器、触觉阵列、激光雷达、深度相机。",
        "<strong>安全红线</strong>：硬件看门狗、过流/过温保护、独立于软件之外的<strong>物理急停回路（E-Stop）</strong>。"
      ]
    }
  ],

  // Slide 16: 3-Track CS Specialization Selector
  tracks: [
    {
      id: "embedded",
      title: "轨道 A · 底层嵌入式与实时系统",
      tag: "最贴近硬件 · 护城河极深",
      accent: "cyan",
      who: "喜欢钻研底层原理、OS、Linux 内核、C/C++、硬件外设和协议栈的同学",
      skills: [
        "<strong>MCU 进阶</strong>：STM32H7 / ESP32-S3 + FreeRTOS，精通 DMA、中断嵌套、低功耗与固件 OTA。",
        "<strong>工业通信</strong>：精通 CAN / CAN-FD 协议设计，了解 EtherCAT 主从站（SOEM / IgH）。",
        "<strong>嵌入式 Linux</strong>：驱动开发基础、设备树（Device Tree）、交叉编译、Yocto/Buildroot 与 <strong>PREEMPT_RT</strong> 实时内核调优。",
        "<strong>硬件调试力</strong>：能看懂原理图，熟练用示波器、逻辑分析仪排查时序和干扰问题。"
      ],
      roles: ["机器人嵌入式软件工程师", "Linux BSP / 驱动工程师", "底层固件与通信架构师"],
      project: "代表简历项目：基于 STM32 + CAN-FD 的多关节实时通信控制器，或在 RK3588 上裁剪 RT-Linux 跑通 1kHz 控制环。"
    },
    {
      id: "system",
      title: "轨道 B · 机器人系统、中间件与控制部署",
      tag: "全栈枢纽 · 需求量最大",
      accent: "teal",
      who: "C++ 功底好、喜欢搭复杂系统、对运动控制/仿真和软硬联调感兴趣的同学",
      skills: [
        "<strong>ROS 2 深度工程</strong>：精通现代 C++（C++17/20）、<code class='inline-code'>ros2_control</code> 硬件接口、DDS QoS 调优与零拷贝通信。",
        "<strong>控制与建模基础</strong>：掌握坐标变换、URDF/MJCF 建模、PID 整定，理解动力学与 MPC/RL 策略部署流程。",
        "<strong>仿真与验证</strong>：熟练使用 MuJoCo / Isaac Lab 搭建仿真环境，打通 SIL/HIL 测试链路。",
        "<strong>系统工程</strong>：整机状态机设计、故障诊断、数据录包回放（MCAP / Foxglove）。"
      ],
      roles: ["机器人系统软件工程师", "运控部署工程师", "中间件 / 整机架构工程师"],
      project: "代表简历项目：基于 ROS 2 + ros2_control 的自主移动机器人或开源机械臂全栈控制系统（含仿真与真机切换）。"
    },
    {
      id: "edgeai",
      title: "轨道 C · 边缘 AI 部署与具身系统工程",
      tag: "前沿风口 · AI 落地刚需",
      accent: "amber",
      who: "对 AI/具身智能感兴趣，但不只想写 Python 调参，想做端侧高性能落地的同学",
      skills: [
        "<strong>异构端侧加速</strong>：Jetson Orin / RK3588 NPU 开发，精通 <strong>TensorRT / ONNX Runtime</strong>、INT8 量化与算子优化。",
        "<strong>多模态数据管线</strong>：高帧率相机采集、硬件触发时间同步、遥操作真机数据采集与清洗管线。",
        "<strong>具身开源生态</strong>：上手 HuggingFace <strong>LeRobot</strong>，理解模仿学习（ACT / Diffusion Policy）和 VLA 的真机推理闭环。",
        "<strong>性能剖析</strong>：熟练用 Nsight / perf 分析 CPU-GPU 内存拷贝瓶颈，把端到端推理压进 30ms。"
      ],
      roles: ["AI 端侧部署工程师", "具身数据与系统工程师", "边缘计算软件工程师"],
      project: "代表简历项目：在 Jetson/RK3588 上部署视觉/模仿学习策略，配合低成本机械臂实现 30Hz 实时抓取闭环。"
    }
  ],

  // Slide 18: 2025-Cohort 6-Stage Interactive Timeline
  timeline: [
    {
      term: "2026 寒假",
      name: "破冰启蒙期",
      tag: "大二上结束 · 现在",
      focus: "把环境装好，让第一行代码驱动真实硬件动起来",
      todos: [
        "电脑装好 <strong>Ubuntu Linux</strong>（双系统或独立盘），熟悉 Shell、Git、CMake 与现代 C++。",
        "花 ¥150 左右入手一套 <strong>STM32（或 ESP32）开发板 + 30元 USB 逻辑分析仪</strong>。",
        "用 3 周打通 GPIO、定时器 PWM、串口通信和 I2C 读取 IMU 传感器数据。"
      ],
      milestone: "里程碑：用串口波形工具（VOFA+）实时画出开发板晃动时的三轴姿态曲线。"
    },
    {
      term: "2027 春季",
      name: "软硬底座期",
      tag: "大二下学期",
      focus: "结合校内《计组/数电》课程，做出第一台闭环小车",
      todos: [
        "学习 <strong>FreeRTOS</strong> 多任务调度、信号量与环形缓冲区，告别死循环 <code class='inline-code'>delay()</code>。",
        "上手 <strong>ROS 2</strong> 基础（节点、Topic、TF 树、URDF），理解上下位机协同。",
        "加入学校机器人社团 / RoboMaster 战队 / 老师实验室，找机械与自动化同学组队。"
      ],
      milestone: "里程碑：做出一台带编码器 PID 闭环调速、支持上位机 ROS 2 键盘遥控的桌面小车。"
    },
    {
      term: "2027 暑假",
      name: "竞赛与选轨期",
      tag: "大二升大三",
      focus: "集中高强度实战，并确定自己的细分主攻方向",
      todos: [
        "打一场硬核比赛（智能车 / RoboMaster / 嵌入式大赛）或独立完成一个完整开源复现。",
        "在 <strong>底层嵌入式 / 系统运控 / 边缘 AI 部署</strong> 三条轨道中选定 1 条主线深挖。",
        "开始系统整理 GitHub 仓库与技术博客，记录自己定位过的硬件与系统 Bug。"
      ],
      milestone: "里程碑：拥有第一个能写进简历、带完整演示视频和源码的软硬结合工程项目。"
    },
    {
      term: "2027 秋季",
      name: "硬核进阶期",
      tag: "大三上学期",
      focus: "将《操作系统》《计算机网络》彻底内化为机器人底层战力",
      todos: [
        "按所选轨道进阶：啃下 <strong>CAN-FD / 嵌入式 Linux 驱动</strong>，或 <strong>ros2_control + MuJoCo</strong>，或 <strong>TensorRT + LeRobot</strong>。",
        "接触工业级平台（Jetson / RK3588 / 开源机械臂 / 激光雷达），从单片机迈向异构系统。",
        "每周精读 1 份优秀开源项目源码或技术文档（FreeRTOS / ROS 2 / SimpleFOC 等）。"
      ],
      milestone: "里程碑：跑通一个包含上位机 Linux + 下位机 MCU 的完整多机/异构机器人项目。"
    },
    {
      term: "2028 春季",
      name: "冲刺实习期",
      tag: "大三下学期",
      focus: "暑期实习面试黄金准备期（决定秋招/保研高度）",
      todos: [
        "梳理核心面试底座：<strong>现代 C++ 八股与内存模型 + OS 并发与实时性 + 算法题 + 项目深挖</strong>。",
        "针对性投递机器人头部企业 / 具身创业公司 / 芯片原厂（如大疆、宇树、智元、优必选、地平线、蔚小理等）暑期实习。",
        "准备保研的同学：同步打磨实验室课题、专利/论文与夏令营工程展示 Demo。"
      ],
      milestone: "里程碑：拿到至少 1 份机器人/硬科技企业的暑期实习 Offer 或目标课题组入营。"
    },
    {
      term: "2028 暑～大四",
      name: "工业落地期",
      tag: "大三暑假 ～ 毕业",
      focus: "见识工业级代码规范，完成从学生到工程师的跃迁",
      todos: [
        "在企业实习中近距离接触量产流程、CI/CD、硬件在环测试（HIL）、版本管理与真实线上故障。",
        "将实习经验与个人优势沉淀为高质量毕业设计（软硬协同系统最具答辩亮点）。",
        "提前批/秋招收割 Offer，或带着极强工程背景进入顶尖机器人实验室深造。"
      ],
      milestone: "里程碑：成为极度稀缺的“懂硬件的 CS 工程师”，拥有远超同龄人的职业选择权。"
    }
  ]
};

window.SLIDES = [
  /* ========================================================================
     SLIDE 1: COVER
     ======================================================================== */
  {
    id: 1,
    section: "INTRO",
    sectionName: "开场",
    title: "从一行代码到物理世界",
    durationMin: 2,
    isHero: true,
    notes: `
      <p><strong>开场破冰（2分钟）：</strong>各位 2025 级计算机学院的同学大家好！今天看到大家非常亲切，你们现在是大二上学期，刚刚学完 C/C++ 和数据结构，马上要进入组成原理、操作系统这些核心课——这其实是切入机器人领域<strong>最黄金的时间窗口</strong>。</p>
      <p><strong>自我介绍：</strong>简单介绍自己在机器人硬件与嵌入式一线的工作内容（比如负责什么机器人产品、日常和哪些芯片/电机/系统打交道）。</p>
      <p><strong>定调：</strong>今天我不讲空泛的行业报告，接下来 90 分钟，我会从一线工程师视角，带大家看清机器人行业的真实面貌、揭开“硬件嵌入式”的硬核底层，最重要的是——<strong>给你们一套明天就能照着动手的 2025 级 CS 专属学习路线图</strong>。</p>
    `,
    render: () => `
      <div class="hero-layout">
        <div class="hero-top-bar">
          <div class="hero-pill">ROBOTICS × EMBEDDED SYSTEMS · 2026.12</div>
          <div class="chrome-meta">90 分钟行业与学习路径专题分享</div>
        </div>

        <div class="hero-center">
          <div>
            <h1 class="hero-title">
              从一行代码到<br /><span class="gradient-text">物理世界</span>
            </h1>
            <p class="hero-desc">
              机器人行业现状、硬件嵌入式核心技术<br />与 <strong>2025 级计算机专业</strong>本科生学习路径指南
            </p>
            <div class="hero-chips">
              <div class="hero-chip"><b>01</b>行业真实格局</div>
              <div class="hero-chip"><b>02</b>硬件嵌入式深潜</div>
              <div class="hero-chip"><b>03</b>大二到大四路线图</div>
              <div class="hero-chip"><b>04</b>避坑与 Q&amp;A</div>
            </div>
          </div>

          <div class="hero-visual-box">
            <svg viewBox="0 0 340 310" width="100%" height="100%" aria-label="机器人软硬协同架构示意图">
              <defs>
                <linearGradient id="gCyan" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.28"/>
                  <stop offset="100%" stop-color="#2dd4bf" stop-opacity="0.08"/>
                </linearGradient>
                <linearGradient id="gAmber" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.28"/>
                  <stop offset="100%" stop-color="#f97316" stop-opacity="0.08"/>
                </linearGradient>
              </defs>
              <!-- Layer 1: AI Brain -->
              <rect x="20" y="16" width="300" height="56" rx="10" fill="url(#gCyan)" stroke="var(--accent-cyan)" stroke-width="1.5"/>
              <text x="36" y="40" fill="var(--text-primary)" font-size="13" font-weight="700">AI 大脑 · SoC (Linux / ROS 2 / VLA)</text>
              <text x="36" y="59" fill="var(--text-muted)" font-size="11" font-family="monospace">10–30 Hz · 感知 / 定位 / 规划 / 推理</text>

              <!-- Arrows -->
              <line x1="170" y1="72" x2="170" y2="96" stroke="var(--accent-cyan)" stroke-width="2" stroke-dasharray="4 3"/>
              <polygon points="165,94 175,94 170,101" fill="var(--accent-cyan)"/>
              <text x="182" y="90" fill="var(--accent-cyan)" font-size="10.5" font-family="monospace">EtherCAT / CAN-FD</text>

              <!-- Layer 2: Real-time MCU -->
              <rect x="20" y="102" width="300" height="62" rx="10" fill="url(#gAmber)" stroke="var(--accent-amber)" stroke-width="1.8"/>
              <text x="36" y="127" fill="var(--text-primary)" font-size="13.5" font-weight="800">实时小脑 · 硬件嵌入式 (MCU / RTOS)</text>
              <text x="36" y="148" fill="var(--accent-amber)" font-size="11" font-family="monospace">1 kHz–20 kHz · 硬实时控制 / 中断 / FOC</text>

              <!-- Branches to hardware -->
              <line x1="85" y1="164" x2="85" y2="194" stroke="var(--accent-teal)" stroke-width="1.8"/>
              <line x1="170" y1="164" x2="170" y2="194" stroke="var(--accent-teal)" stroke-width="1.8"/>
              <line x1="255" y1="164" x2="255" y2="194" stroke="var(--accent-rose)" stroke-width="1.8"/>

              <rect x="20" y="196" width="102" height="52" rx="8" fill="var(--accent-teal-bg)" stroke="var(--accent-teal)" stroke-width="1.2"/>
              <text x="71" y="219" text-anchor="middle" fill="var(--text-primary)" font-size="12" font-weight="700">关节电机</text>
              <text x="71" y="236" text-anchor="middle" fill="var(--text-muted)" font-size="10" font-family="monospace">PWM / 编码器</text>

              <rect x="128" y="196" width="90" height="52" rx="8" fill="var(--accent-cyan-bg)" stroke="var(--accent-cyan)" stroke-width="1.2"/>
              <text x="173" y="219" text-anchor="middle" fill="var(--text-primary)" font-size="12" font-weight="700">传感器</text>
              <text x="173" y="236" text-anchor="middle" fill="var(--text-muted)" font-size="10" font-family="monospace">IMU/力/视觉</text>

              <rect x="224" y="196" width="96" height="52" rx="8" fill="var(--accent-rose-bg)" stroke="var(--accent-rose)" stroke-width="1.2"/>
              <text x="272" y="219" text-anchor="middle" fill="var(--text-primary)" font-size="12" font-weight="700">电源安全</text>
              <text x="272" y="236" text-anchor="middle" fill="var(--text-muted)" font-size="10" font-family="monospace">BMS / E-Stop</text>

              <!-- Physical World Base -->
              <rect x="20" y="264" width="300" height="32" rx="6" fill="var(--bg-surface-2)" stroke="var(--border)" stroke-dasharray="4 3"/>
              <text x="170" y="285" text-anchor="middle" fill="var(--text-secondary)" font-size="12" font-weight="700">物理世界 · 力 / 摩擦 / 电磁干扰 / 实时约束</text>
            </svg>
          </div>
        </div>

        <div class="hero-footer">
          <span>分享嘉宾：机器人硬件与嵌入式方向工程师</span>
          <span>面向听众：2025 级计算机科学与技术专业本科生</span>
          <span>按 <kbd>→</kbd> 开始 · 按 <kbd>T</kbd> 切换投影模式 · 按 <kbd>S</kbd> 打开双屏备注</span>
        </div>
      </div>
    `
  },

  /* ========================================================================
     SLIDE 2: WHY CS STUDENTS SHOULD CARE ABOUT HARDWARE & EMBEDDED
     ======================================================================== */
  {
    id: 2,
    section: "INTRO",
    sectionName: "破冰与议程",
    title: "一个反直觉的事实：CS 专业为什么要懂硬件嵌入式？",
    durationMin: 3,
    notes: `
      <p><strong>现场互动（1分钟）：</strong>可以先问台下同学举手：“有多少同学觉得计算机专业就是写 Web、搞 AI 大模型，硬件嵌入式是电子、自动化专业焊电路板的事？”估计会有很多人举手。</p>
      <p><strong>打破认知（2分钟）：</strong>告诉大家一线真相——今天的智能机器人，70% 的嵌入式工作根本不是拿电烙铁焊板子，而是<strong>Linux/RTOS 实时调度、高性能 C/C++、异构计算、工业总线通信和软硬协同</strong>。你们明年要学的 OS、计组、计网，在纯业务开发里可能只用来背八股，但在机器人嵌入式里<strong>每天都在真实敲代码用上</strong>！</p>
      <p>快速过一遍下方 90 分钟议程，特别强调：今天一半的时间都留给<strong>学习路径</strong>。</p>
    `,
    render: () => `
      <div class="slide-head">
        <h2 class="slide-title">一个反直觉的事实：CS 专业为什么要懂<span class="hl-cyan">硬件嵌入式</span>？</h2>
        <p class="slide-subtitle">先打破两个常见误区，看看计算机专业在机器人产业链里的真正主场</p>
      </div>
      <div class="slide-body">
        <div class="grid-2">
          <div class="card card-accent-rose">
            <div class="card-header">
              <div class="card-title">常见误区（校园视角）</div>
              <span class="tag tag-rose">MYTH</span>
            </div>
            <ul class="bullet-list rose">
              <li><strong>“机器人 = Python + 深度学习调包”</strong>：以为把大模型接上摄像头，机器人就会自己干活了。</li>
              <li><strong>“嵌入式 = 电子/自动化专业焊电路板”</strong>：觉得自己没学过模电数电，离硬件太远。</li>
              <li><strong>“学底层太苦，不如纯软来钱快”</strong>：忽略了 AI 时代纯表层 CRUD 代码正在被快速替代的趋势。</li>
            </ul>
          </div>

          <div class="card card-accent-emerald">
            <div class="card-header">
              <div class="card-title">真实工业界（一线视角）</div>
              <span class="tag tag-emerald">REALITY</span>
            </div>
            <ul class="bullet-list emerald">
              <li><strong>现代嵌入式 70% 是硬核系统软件</strong>：RTOS 实时调度、Linux 驱动、C++ 零拷贝通信、端侧算力压榨。</li>
              <li><strong>CS 核心课的终极实战场</strong>：组成原理、操作系统、计网、数据结构，在这里全都是真枪实弹。</li>
              <li><strong>极高的职业护城河</strong>：AI 可以瞬间生成网页代码，但很难替你在真机上定位 CAN 丢帧、时序抖动和软硬联调 Bug。</li>
            </ul>
          </div>
        </div>

        <div class="card" style="padding: 15px 22px; flex-direction: row; align-items: center; justify-content: space-between;">
          <div style="font-weight: 800; font-size: 15px; color: var(--accent-cyan); white-space: nowrap;">今日 90 分钟路线</div>
          <div style="display: flex; gap: 12px; flex: 1; justify-content: flex-end; flex-wrap: wrap;">
            <span class="tag tag-cyan">Part 1 · 行业现状 (14 min)</span>
            <span class="tag tag-amber">Part 2 · 核心技术与嵌入式深潜 (27 min)</span>
            <span class="tag tag-emerald">Part 3 · 2025级 CS 学习路径 (32 min)</span>
            <span class="tag tag-indigo">Part 4 · 结语与 Q&amp;A (12 min)</span>
          </div>
        </div>
      </div>
    `
  },

  /* ========================================================================
     SLIDE 3: INDUSTRY WATERSHED
     ======================================================================== */
  {
    id: 3,
    section: "PART 01",
    sectionName: "行业现状",
    title: "时代分水岭：从“专用自动化”迈向“通用具身智能”",
    durationMin: 5,
    notes: `
      <p><strong>讲透三个代际跃迁（5分钟）：</strong></p>
      <p>1. <strong>第一阶段（工业自动化）</strong>：像汽车焊装线上的机械臂，特点是“铁笼子里的肌肉男”，精度极高但完全没智能，环境变 1 厘米就撞毁。</p>
      <p>2. <strong>第二阶段（专用移动智能）</strong>：扫地机、仓储 AGV/AMR、无人机。特点是有了“眼睛和导航”（SLAM），能跑在半结构化环境里，已经产生千亿级成熟市场。</p>
      <p>3. <strong>第三阶段（具身智能 Embodied AI）</strong>：2024～2026 年爆发的大浪潮。AI 开始拥有身体，大模型（VLA）让机器人尝试理解语言、泛化抓取、适应非结构化环境。</p>
      <p><strong>关键转折</strong>：过去限制机器人的是“不够聪明”，现在 AI 大脑跑得很快，反过来把瓶颈暴露在了<strong>硬件本体、灵巧手、传感器、边缘算力和实时控制</strong>上——这正是硬件嵌入式大爆发的底层逻辑。</p>
    `,
    render: () => `
      <div class="slide-head">
        <h2 class="slide-title">时代分水岭：从<span class="hl-amber">专用自动化</span>迈向<span class="hl-cyan">通用具身智能</span></h2>
        <p class="slide-subtitle">理解机器人行业的三次范式跃迁，看懂为什么当下是软硬协同的大拐点</p>
      </div>
      <div class="slide-body">
        <div class="grid-3">
          <div class="card card-accent-indigo">
            <div class="card-header">
              <div class="card-title">1.0 专用自动化</div>
              <span class="tag tag-indigo">工业时代</span>
            </div>
            <p style="font-size:14px; color:var(--text-muted);">代表：工业焊接机械臂、产线分拣机</p>
            <ul class="bullet-list">
              <li><strong>环境</strong>：高度结构化，人机隔离（关在安全围栏里）。</li>
              <li><strong>能力</strong>：靠人工示教、写死轨迹，重复定位精度可达 0.02mm。</li>
              <li><strong>核心技术</strong>：PLC、精密减速器、伺服控制。</li>
            </ul>
          </div>

          <div class="card card-accent-teal">
            <div class="card-header">
              <div class="card-title">2.0 专用移动智能</div>
              <span class="tag tag-teal">商业普及期</span>
            </div>
            <p style="font-size:14px; color:var(--text-muted);">代表：扫地/割草机、仓储 AMR、无人机</p>
            <ul class="bullet-list teal">
              <li><strong>环境</strong>：半结构化场景，具备自主避障与建图能力。</li>
              <li><strong>能力</strong>：单一任务做到极致，已跑通规模化商业闭环。</li>
              <li><strong>核心技术</strong>：SLAM、嵌入式芯片、低成本传感器与极致工程。</li>
            </ul>
          </div>

          <div class="card card-accent-cyan">
            <div class="card-header">
              <div class="card-title">3.0 具身智能时代</div>
              <span class="tag tag-cyan">2025–2026 爆发</span>
            </div>
            <p style="font-size:14px; color:var(--text-muted);">代表：人形机器人、双臂移动操作、灵巧手</p>
            <ul class="bullet-list">
              <li><strong>环境</strong>：开放非结构化场景，与人类共享空间。</li>
              <li><strong>能力</strong>：听懂自然语言、泛化操作未知物体、自我纠错。</li>
              <li><strong>核心技术</strong>：VLA 大模型 + Sim2Real + <strong>高集成硬实时底层</strong>。</li>
            </ul>
          </div>
        </div>

        <div class="callout">
          <strong>一线核心洞察：</strong>大语言模型正在拉高机器人的“智力天花板”，但真正卡住商业落地的，越来越集中在<strong>算力功耗比、实时通信延迟、高可靠关节硬件与真机数据闭环</strong>——硬件与嵌入式正在从“配角”变为决胜关键。
        </div>
      </div>
    `
  },

  /* ========================================================================
     SLIDE 4: COMMERCIAL REALITY
     ======================================================================== */
  {
    id: 4,
    section: "PART 01",
    sectionName: "行业现状",
    title: "冰火两重天：机器人赛道的真实商业格局",
    durationMin: 5,
    notes: `
      <p><strong>帮学生去滤镜（5分钟）：</strong>在 B 站和短视频上，大家每天看到各种人形机器人跳舞、翻跟头、叠衣服，容易觉得机器人马上要走进千家万户了。作为业内人士，我要给大家泼一点清醒的“冷水”，也指出真正的“金矿”。</p>
      <p><strong>左列（基本盘）：</strong>工业臂、AMR、扫地机、割草机、无人机、医疗机器人。这些领域不怎么上热搜，但它们有真实营收、海量出货量，<strong>是目前招聘本科生、硕士生最稳健、岗位最多的基本盘</strong>。这里的关键词是“成本、良率、稳定性”。</p>
      <p><strong>右列（前沿爆发区）：</strong>人形机器人、四足、灵巧手、具身智能创业公司。融资火热、技术迭代极快，但一定要看清三道难关：Demo 90% 成功率和工业级 99.9% 之间差着十倍工程量；真机数据极其昂贵；硬件电机/灵巧手连续干活几小时后的发热和寿命问题。</p>
      <p><strong>总结建议：</strong>选方向时既要抬头看前沿（具身/人形），也要脚踏实地学基本盘通用的硬技术——因为<strong>底层嵌入式和系统能力在两边是完全通用的</strong>。</p>
    `,
    render: () => `
      <div class="slide-head">
        <h2 class="slide-title"><span class="hl-amber">冰火两重天</span>：机器人赛道的真实商业格局</h2>
        <p class="slide-subtitle">短视频里的酷炫 Demo ≠ 工厂和家庭里的稳定产品，看清“成熟基本盘”与“前沿爆发区”</p>
      </div>
      <div class="slide-body">
        <div class="grid-2">
          <div class="card card-accent-emerald">
            <div class="card-header">
              <div class="card-title">成熟商业化赛道（行业基本盘）</div>
              <span class="tag tag-emerald">规模量产 · 岗位基数大</span>
            </div>
            <ul class="bullet-list emerald">
              <li><strong>典型品类</strong>：工业/协作机械臂、仓储物流 AMR、消费级机器人（扫地/割草/泳池）、无人机、手术机器人。</li>
              <li><strong>竞争焦点</strong>：技术路线已收敛，拼的是<strong>BOM 成本控制、极端工况稳定性、量产一致性与供应链</strong>。</li>
              <li><strong>对工程师的考验</strong>：把一颗芯片压榨到极致、让系统连续运行 7×24 小时不死机、降低 5 元物料成本。</li>
              <li><strong>就业价值</strong>：工程规范成熟，是本科生建立<strong>工业级工程素养</strong>的最佳练兵场。</li>
            </ul>
          </div>

          <div class="card card-accent-amber">
            <div class="card-header">
              <div class="card-title">前沿爆发赛道（高热探索区）</div>
              <span class="tag tag-amber">资本密集 · 快速迭代</span>
            </div>
            <ul class="bullet-list amber">
              <li><strong>典型品类</strong>：人形机器人、四足/轮足机器人、多自由度灵巧手、通用具身大模型平台。</li>
              <li><strong>现状真相</strong>：学术与 Demo 进展惊人，但距离大规模“进厂拧螺丝 / 进家做家务”还有三大硬骨头：</li>
              <li><strong>三道难关</strong>：① <strong>泛化与长程可靠性</strong>（90% 到 99.9% 的鸿沟）；② <strong>高质量真机数据稀缺</strong>；③ <strong>关节寿命、散热与整机成本</strong>。</li>
              <li><strong>就业价值</strong>：成长极快、天花板高，但更偏爱<strong>上手即能干活的强动手型人才</strong>。</li>
            </ul>
          </div>
        </div>

        <div class="callout amber">
          <strong>清醒结论：</strong>无论你在基本盘还是爆发区，真正决定你能走多远的，不是会不会追热点名词，而是你掌握的<strong>底层技术栈是否可迁移</strong>——Linux、C++、RTOS、总线通信、软硬联调在所有机器人赛道都是硬通货。
        </div>
      </div>
    `
  },

  /* ========================================================================
     SLIDE 5: TALENT MARKET FOR CS STUDENTS
     ======================================================================== */
  {
    id: 5,
    section: "PART 01",
    sectionName: "行业现状",
    title: "一线招聘视角：机器人公司到底缺什么样的 CS 人才？",
    durationMin: 4,
    notes: `
      <p><strong>讲点求职大实话（4分钟）：</strong>结合自己面实习生和校招生的经历来讲，学生最爱听这块。</p>
      <p><strong>拥挤区：</strong>现在每年计算机毕业生海量，如果简历上只有“用 PyTorch 跑过开源模型、写过一个 SpringBoot 商城”，竞争极度惨烈。</p>
      <p><strong>稀缺区（黄金交叉带）：</strong>机器人公司招嵌入式/系统岗时经常感叹——“懂电子的同学写起大型 C++ 和 Linux 架构吃力，而计算机科班的同学一听要看原理图、查寄存器、接示波器就跑了。”</p>
      <p>所以，只要你是<strong>计算机科班底子 + 愿意往前迈半步懂硬件嵌入式</strong>，你在整个招聘市场里立刻进入<strong>供不应求的稀缺象限</strong>！</p>
    `,
    render: () => `
      <div class="slide-head">
        <h2 class="slide-title">一线招聘视角：机器人公司到底缺什么样的 <span class="hl-cyan">CS 人才</span>？</h2>
        <p class="slide-subtitle">从面试官视角看“红海内卷区”与“稀缺蓝海区”的能力错位</p>
      </div>
      <div class="slide-body">
        <div class="grid-3">
          <div class="card card-accent-rose">
            <div class="card-header">
              <div class="card-title">高度内卷区</div>
              <span class="tag tag-rose">供大于求</span>
            </div>
            <ul class="bullet-list rose">
              <li>只会调开源模型 API / 跑通 GitHub README，讲不清底层原理。</li>
              <li>只懂纯应用层脚本，不关心内存、延迟、并发与硬件资源限制。</li>
              <li>简历清一色“复现论文 / 课程作业”，<strong>从未在真实硬件上调通过闭环系统</strong>。</li>
            </ul>
          </div>

          <div class="card card-accent-cyan" style="border: 1.5px solid var(--accent-cyan); background: linear-gradient(180deg, var(--accent-cyan-bg), var(--bg-surface));">
            <div class="card-header">
              <div class="card-title">稀缺蓝海区（CS 主场）</div>
              <span class="tag tag-cyan">高薪抢手</span>
            </div>
            <ul class="bullet-list">
              <li><strong>懂硬件的软件工程师</strong>：C++ / Linux / OS 功底扎实，同时看得懂原理图、敢抓波形、能写驱动和固件。</li>
              <li><strong>懂部署的算法工程人</strong>：能把 AI 模型量化加速塞进边缘芯片，并把端到端延迟压进毫秒级。</li>
              <li><strong>跨界“接口人”</strong>：既能跟算法聊坐标系，又能跟硬件聊 CAN 帧率和电源纹波。</li>
            </ul>
          </div>

          <div class="card card-accent-teal">
            <div class="card-header">
              <div class="card-title">校招面试官最看重什么？</div>
              <span class="tag tag-teal">核心标尺</span>
            </div>
            <ul class="bullet-list teal">
              <li><strong>底层硬实力</strong>：现代 C/C++、操作系统（中断/锁/调度）、网络与总线通信。</li>
              <li><strong>真机排错经历</strong>：你踩过什么硬件坑？怎么用工具定位并解决的？</li>
              <li><strong>工程习惯</strong>：代码结构清晰、会 Git/CMake、有系统化测试意识。</li>
            </ul>
          </div>
        </div>

        <div class="callout emerald">
          <strong>给 2025 级 CS 的差异化策略：</strong>不需要去跟电子专业拼画 12 层高速 PCB，只要用你的 <strong>CS 系统软件优势 + 半步硬件嵌入式能力</strong>，就能形成降维打击级别的竞争力。
        </div>
      </div>
    `
  },

  /* ========================================================================
     SLIDE 6: INTERACTIVE 4-LAYER ROBOT ARCHITECTURE EXPLORER
     ======================================================================== */
  {
    id: 6,
    section: "PART 02",
    sectionName: "核心技术全景",
    title: "机器人技术全景：四层架构拆解（点击互动探索）",
    durationMin: 5,
    notes: `
      <p><strong>互动讲解（5分钟）：</strong>这一页是可点击的互动架构图！现场用鼠标从上往下依次点击 L4 → L3 → L2 → L1 四个层级。</p>
      <p><strong>重点提醒学生观察右侧的“运行频率”和“延迟预算”：</strong></p>
      <p>- L4 大脑：1~30Hz，允许几十到几百毫秒（看清物体、规划路径）。</p>
      <p>- L3 神经网络：百赫兹到几千赫兹，需要高精度时钟同步。</p>
      <p>- L2 小脑（硬件嵌入式核心）：1kHz~20kHz，抖动要求微秒级！</p>
      <p>- L1 躯干物理世界：力、电、热和安全急停。</p>
      <p>通过这张图，让计算机学生瞬间明白：<strong>机器人不是一个程序，而是一个跨越 5 个数量级时间尺度的分布式实时系统！</strong></p>
    `,
    render: () => `
      <div class="slide-head">
        <h2 class="slide-title">机器人技术全景：<span class="hl-cyan">四层架构</span>拆解（点击每层查看详情）</h2>
        <p class="slide-subtitle">机器人不是单个程序，而是跨越“秒级思考”到“微秒级控制”的分布式软硬协同系统</p>
      </div>
      <div class="slide-body">
        <div class="arch-explorer" id="arch-explorer">
          <div class="arch-stack" id="arch-stack"></div>
          <div class="arch-detail-panel" id="arch-detail"></div>
        </div>
      </div>
    `,
    remoteControls: {
      title: "远程互动 · 四层架构切换",
      options: [
        { value: 0, label: "L4 大脑与眼睛 (1–30Hz)" },
        { value: 1, label: "L3 神经网络与总线" },
        { value: 2, label: "L2 小脑 · 嵌入式实时" },
        { value: 3, label: "L1 躯干与电源安全" }
      ],
      defaultValue: 2
    },
    onMount: (container, registerCleanup, widgetApi) => {
      const stackEl = container.querySelector("#arch-stack");
      const detailEl = container.querySelector("#arch-detail");
      const layers = window.INTERACTIVE_DATA.archLayers;
      let activeIdx = (widgetApi && widgetApi.getInitial() !== undefined) ? Number(widgetApi.getInitial()) : 2;

      function renderExplorer() {
        stackEl.innerHTML = layers.map((layer, idx) => `
          <button class="arch-layer-btn ${idx === activeIdx ? "active" : ""}" data-idx="${idx}">
            <div class="arch-layer-left">
              <div class="arch-layer-name">
                <span class="tag ${idx === 2 ? "tag-amber" : idx === 0 ? "tag-cyan" : idx === 1 ? "tag-teal" : "tag-rose"}">${layer.badge}</span>
                <span>${layer.name}</span>
              </div>
              <div class="arch-layer-sub">${layer.sub}</div>
            </div>
            <div class="arch-layer-freq">${layer.freq}</div>
          </button>
        `).join("");

        const cur = layers[activeIdx];
        detailEl.innerHTML = `
          <div class="card-header">
            <div class="card-title">${cur.badge} · ${cur.name}</div>
          </div>
          <div class="arch-kv-grid">
            <div class="arch-kv"><div class="arch-kv-label">典型运行频率</div><div class="arch-kv-val" style="color:var(--accent-amber)">${cur.freq}</div></div>
            <div class="arch-kv"><div class="arch-kv-label">延迟 / 抖动要求</div><div class="arch-kv-val" style="color:var(--accent-cyan)">${cur.latency}</div></div>
            <div class="arch-kv"><div class="arch-kv-label">代表计算平台</div><div class="arch-kv-val">${cur.compute}</div></div>
            <div class="arch-kv"><div class="arch-kv-label">操作系统 / 协议</div><div class="arch-kv-val">${cur.os}</div></div>
          </div>
          <ul class="bullet-list" style="margin-top:4px;">
            ${cur.bullets.map(b => `<li>${b}</li>`).join("")}
          </ul>
          <div class="callout emerald" style="margin-top:auto; padding:10px 14px; font-size:14px;">
            <strong>CS 学生的核心角色：</strong>${cur.csRole}
          </div>
        `;

        stackEl.querySelectorAll(".arch-layer-btn").forEach(btn => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            activeIdx = Number(btn.dataset.idx);
            renderExplorer();
            if (widgetApi) widgetApi.notify(activeIdx);
          });
        });
      }

      if (widgetApi) {
        widgetApi.registerSetter((val) => {
          const n = Number(val);
          if (n >= 0 && n < layers.length) {
            activeIdx = n;
            renderExplorer();
          }
        });
      }

      renderExplorer();
    }
  },

  /* ========================================================================
     SLIDE 7: BRAIN & EYES (CLASSIC VS EMBODIED AI)
     ======================================================================== */
  {
    id: 7,
    section: "PART 02",
    sectionName: "核心技术全景",
    title: "大脑与眼睛：传统确定性算法 vs 具身大模型",
    durationMin: 3,
    notes: `
      <p><strong>快速科普上层算法（3分钟）：</strong>虽然我是硬件嵌入式方向，但也必须带大家看清上层算法现状，这样你们才知道自己的底层代码是在给谁服务的。</p>
      <p>很多同学问：“有了 VLA 大模型，还要学传统 SLAM 和运动规划吗？”答案是<strong>绝对需要</strong>！</p>
      <p>因为大模型本质是概率输出，存在幻觉和延迟；而在真实物理世界里，撞墙、夹伤人、电机过载是不可逆的。工业界的真实架构永远是<strong>“快慢双系统”</strong>：慢系统（大模型）负责语义理解和泛化决策，快系统（传统几何/控制/硬件安全）负责高精度执行与安全兜底。</p>
    `,
    render: () => `
      <div class="slide-head">
        <h2 class="slide-title">大脑与眼睛：<span class="hl-teal">传统确定性算法</span> 与 <span class="hl-cyan">具身大模型</span> 共生</h2>
        <p class="slide-subtitle">大模型没有消灭传统算法，真实机器人永远采用“快慢双系统”协同架构</p>
      </div>
      <div class="slide-body">
        <div class="grid-2">
          <div class="card card-accent-teal">
            <div class="card-header">
              <div class="card-title">传统空间与控制算法（快系统 / 安全底线）</div>
              <span class="tag tag-teal">确定性 · 可解释</span>
            </div>
            <ul class="bullet-list teal">
              <li><strong>SLAM 定位建图</strong>：激光雷达 + 视觉 + IMU 紧耦合融合（如 FAST-LIO、ORB-SLAM），厘米级定位。</li>
              <li><strong>路径与轨迹规划</strong>：A* / RRT / 优化规划器（Nav2 / MoveIt 2），保证无碰撞与动力学可行。</li>
              <li><strong>经典控制</strong>：PID、LQR、MPC（模型预测控制）、全身控制 WBC。</li>
              <li><strong>不可替代性</strong>：数学可证明稳定、毫秒级确定性响应、算力消耗低。</li>
            </ul>
          </div>

          <div class="card card-accent-cyan">
            <div class="card-header">
              <div class="card-title">具身智能前沿（慢系统 / 泛化上限）</div>
              <span class="tag tag-cyan">数据驱动 · 强泛化</span>
            </div>
            <ul class="bullet-list">
              <li><strong>模仿学习</strong>：ACT、Diffusion Policy，通过人类遥操作演示学会叠衣服、插拔线等灵巧操作。</li>
              <li><strong>VLA 大模型</strong>：Vision-Language-Action，输入图像与自然语言指令，直接输出动作轨迹。</li>
              <li><strong>强化学习（RL）</strong>：在仿真里并行训练数千台机器人，涌现超强抗干扰步态（四足/人形跑酷）。</li>
              <li><strong>工程瓶颈</strong>：推理延迟高、显存吃紧、高度依赖<strong>底层高质量传感器数据流</strong>。</li>
            </ul>
          </div>
        </div>

        <div class="callout">
          <strong>底层工程师的视角：</strong>无论上层跑的是 SLAM 还是最前沿的 VLA，如果底层<strong>图像和关节编码器时间戳对不齐、执行动作延迟 100ms、力控发散</strong>，再强的 AI 大脑也只会变成“手脚不听使唤的醉汉”。
        </div>
      </div>
    `
  },

  /* ========================================================================
     SLIDE 8: EMBEDDED DEEP DIVE 1 - HETEROGENEOUS COMPUTE ARCHITECTURE
     ======================================================================== */
  {
    id: 8,
    section: "PART 02",
    sectionName: "硬件嵌入式深潜",
    title: "嵌入式深潜 (1)：为什么一台机器人有好几颗“芯”？",
    durationMin: 4,
    notes: `
      <p><strong>进入我的主战场——硬件嵌入式深潜！（4分钟）</strong></p>
      <p>很多计算机同学刚接触机器人时会问：“我直接买一台高配工控机或者 Jetson Orin，用 USB 连上所有电机和传感器不就行了吗？为什么还要折腾单片机 MCU？”</p>
      <p>借这张硬件拓扑图讲清楚<strong>异构计算（Heterogeneous Computing）</strong>的本质：分工各司其职！</p>
      <p>- <strong>算力域（SoC）</strong>：像 Jetson Orin / RK3588，擅长并行计算、AI 推理和 Linux 生态，但 OS 调度不可控，且 IO 接口和抗干扰弱。</p>
      <p>- <strong>实时控制域（MCU/DSP）</strong>：像 STM32H7、C2000，主频不高，但硬件外设极其丰富（高精度定时器、ADC、CAN 控制器），响应是纳秒/微秒级确定性的。</p>
      <p>- <strong>安全电源域</strong>：BMS 电池管理、硬件看门狗、物理急停——哪怕 Linux 蓝屏死机，硬件回路必须在 10ms 内断电刹车！</p>
    `,
    render: () => `
      <div class="slide-head">
        <h2 class="slide-title">嵌入式深潜 (1)：<span class="hl-amber">异构计算架构</span>——为什么需要多颗“芯”？</h2>
        <p class="slide-subtitle">算力强不等于实时性好，真实机器人的硬件设计核心是“算力域 + 实时域 + 安全域”解耦</p>
      </div>
      <div class="slide-body">
        <div class="card" style="padding: 16px 20px; flex: 1; justify-content: center;">
          <svg viewBox="0 0 1140 350" width="100%" height="100%" aria-label="机器人异构计算硬件拓扑图">
            <!-- Domain 1: Compute SoC -->
            <rect x="16" y="18" width="360" height="314" rx="14" fill="var(--accent-cyan-bg)" stroke="var(--accent-cyan)" stroke-width="1.8"/>
            <text x="36" y="48" fill="var(--accent-cyan)" font-size="16" font-weight="800">① 大算力域 · SoC / 工控机（大脑）</text>
            <text x="36" y="70" fill="var(--text-muted)" font-size="13" font-family="monospace">Jetson Orin / RK3588 / RDK / x86</text>

            <rect x="36" y="88" width="320" height="66" rx="10" fill="var(--bg-surface)" stroke="var(--border-strong)"/>
            <text x="52" y="114" fill="var(--text-primary)" font-size="14" font-weight="700">OS：Ubuntu Linux + ROS 2</text>
            <text x="52" y="136" fill="var(--text-secondary)" font-size="12.5">擅长：AI 推理、视觉处理、SLAM、多进程复杂生态</text>

            <rect x="36" y="168" width="320" height="66" rx="10" fill="var(--bg-surface)" stroke="var(--border-strong)"/>
            <text x="52" y="194" fill="var(--text-primary)" font-size="14" font-weight="700">高速传感器接入</text>
            <text x="52" y="216" fill="var(--text-secondary)" font-size="12.5">MIPI-CSI / USB3 深度相机 · 千兆网激光雷达</text>

            <rect x="36" y="248" width="320" height="64" rx="10" fill="var(--accent-rose-bg)" stroke="var(--accent-rose)"/>
            <text x="52" y="274" fill="var(--accent-rose)" font-size="13.5" font-weight="700">天然短板</text>
            <text x="52" y="296" fill="var(--text-secondary)" font-size="12.5">非硬实时、启动慢、功耗高（15W–60W）、IO少</text>

            <!-- Connection 1 -> 2 -->
            <line x1="376" y1="145" x2="436" y2="145" stroke="var(--accent-teal)" stroke-width="3"/>
            <polygon points="434,139 446,145 434,151" fill="var(--accent-teal)"/>
            <polygon points="378,139 366,145 378,151" fill="var(--accent-teal)"/>
            <text x="406" y="124" text-anchor="middle" fill="var(--accent-teal)" font-size="11.5" font-weight="700" font-family="monospace">EtherCAT</text>
            <text x="406" y="170" text-anchor="middle" fill="var(--accent-teal)" font-size="11.5" font-weight="700" font-family="monospace">CAN-FD / SPI</text>

            <!-- Domain 2: Real-time MCU -->
            <rect x="446" y="18" width="360" height="314" rx="14" fill="var(--accent-amber-bg)" stroke="var(--accent-amber)" stroke-width="1.8"/>
            <text x="466" y="48" fill="var(--accent-amber)" font-size="16" font-weight="800">② 硬实时控制域 · MCU / DSP（小脑）</text>
            <text x="466" y="70" fill="var(--text-muted)" font-size="13" font-family="monospace">STM32H7 / NXP RT1060 / TI C2000</text>

            <rect x="466" y="88" width="320" height="66" rx="10" fill="var(--bg-surface)" stroke="var(--border)"/>
            <text x="482" y="114" fill="var(--text-primary)" font-size="14" font-weight="700">OS：FreeRTOS / Zephyr / 裸机中断</text>
            <text x="482" y="136" fill="var(--text-secondary)" font-size="12.5">擅长：微秒级确定性响应、毫秒启动、低功耗稳定</text>

            <rect x="466" y="168" width="320" height="66" rx="10" fill="var(--bg-surface)" stroke="var(--border)"/>
            <text x="482" y="194" fill="var(--text-primary)" font-size="14" font-weight="700">高频底层任务</text>
            <text x="482" y="216" fill="var(--text-secondary)" font-size="12.5">1kHz 运动闭环 · 20kHz 电机 FOC · IMU/编码器采集</text>

            <rect x="466" y="248" width="320" height="64" rx="10" fill="var(--accent-emerald-bg)" stroke="var(--accent-emerald)"/>
            <text x="482" y="274" fill="var(--accent-emerald)" font-size="13.5" font-weight="700">为什么不能省掉它？</text>
            <text x="482" y="296" fill="var(--text-secondary)" font-size="12.5">专用硬件外设（高级PWM/DMA/ADC）+ 硬实时保障</text>

            <!-- Connection 2 -> 3 -->
            <line x1="806" y1="145" x2="862" y2="145" stroke="var(--accent-rose)" stroke-width="3"/>
            <polygon points="860,139 872,145 860,151" fill="var(--accent-rose)"/>
            <text x="836" y="128" text-anchor="middle" fill="var(--accent-rose)" font-size="11.5" font-weight="700" font-family="monospace">PWM/安全</text>

            <!-- Domain 3: Power & Actuators -->
            <rect x="872" y="18" width="252" height="314" rx="14" fill="var(--accent-rose-bg)" stroke="var(--accent-rose)" stroke-width="1.8"/>
            <text x="890" y="48" fill="var(--accent-rose)" font-size="16" font-weight="800">③ 功率与安全域</text>
            <text x="890" y="70" fill="var(--text-muted)" font-size="13" font-family="monospace">执行器 / BMS / 安全回路</text>

            <rect x="890" y="92" width="216" height="66" rx="10" fill="var(--bg-surface)" stroke="var(--border)"/>
            <text x="904" y="118" fill="var(--text-primary)" font-size="13.5" font-weight="700">关节执行器（N个节点）</text>
            <text x="904" y="140" fill="var(--text-secondary)" font-size="12">电机+减速器+MOS驱动+编码器</text>

            <rect x="890" y="172" width="216" height="64" rx="10" fill="var(--bg-surface)" stroke="var(--border)"/>
            <text x="904" y="198" fill="var(--text-primary)" font-size="13.5" font-weight="700">电源管理（BMS/配电）</text>
            <text x="904" y="220" fill="var(--text-secondary)" font-size="12">48V/24V/12V/5V 隔离供电</text>

            <rect x="890" y="250" width="216" height="62" rx="10" fill="var(--bg-surface)" stroke="var(--accent-rose)" stroke-width="1.5"/>
            <text x="904" y="276" fill="var(--accent-rose)" font-size="13.5" font-weight="800">硬件急停 &amp; 看门狗</text>
            <text x="904" y="298" fill="var(--text-secondary)" font-size="12">软件死机时硬件独立断电抱闸</text>
          </svg>
        </div>

        <div class="callout amber">
          <strong>一句话记住异构设计：</strong>让 <strong>SoC</strong> 做聪明的事，让 <strong>MCU</strong> 做准时的事，让<strong>硬件电路</strong>守住安全的底线。
        </div>
      </div>
    `
  },

  /* ========================================================================
     SLIDE 9: INTERACTIVE REAL-TIME CONTROL LOOP JITTER SIMULATOR
     ======================================================================== */
  {
    id: 9,
    section: "PART 02",
    sectionName: "硬件嵌入式深潜",
    title: "嵌入式深潜 (2)：硬实时——5ms 抖动如何毁掉一台机器人？",
    durationMin: 5,
    notes: `
      <p><strong>高光互动环节（5分钟）：</strong>这一页是一个实时波形模拟器！演示 1kHz 控制环（目标周期 1000μs = 1ms）。</p>
      <p><strong>操作演示：</strong></p>
      <p>1. 先默认停在<strong>“普通 Linux + Python”</strong>：让学生看波形上的红色尖峰！讲清楚为什么会有尖峰——OS 进程调度抢占、后台日志刷盘、Python GC 垃圾回收，随便卡一下 4~8ms。在网页开发里卡 5ms 人类根本感知不到，但在四足/人形平衡控制里，5ms 没收到力矩指令，电机就可能发散震荡直接摔机！</p>
      <p>2. 点击切换到<strong>“RT-Linux (PREEMPT_RT) + C++”</strong>：看抖动瞬间收窄到几十微秒（绑定核心 CPU affinity、锁内存 mlockall、禁用动态分配）。</p>
      <p>3. 点击切换到<strong>“MCU + FreeRTOS / 硬件定时器中断”</strong>：看波形几乎贴成一条笔直的绿线（抖动 < 2μs）！</p>
      <p><strong>点题：</strong>告诉学生——这就是明年《操作系统》里学的<strong>调度算法、中断延迟、优先级反转、内存分页缺页</strong>在物理世界里的真实模样！</p>
    `,
    render: () => `
      <div class="slide-head">
        <h2 class="slide-title">嵌入式深潜 (2)：<span class="hl-rose">硬实时</span>——为什么 5ms 抖动就能让机器人摔倒？</h2>
        <p class="slide-subtitle">点击切换三种运行环境，实时观察 1 kHz 运动控制环（目标周期 1000 μs）的执行抖动（Jitter）</p>
      </div>
      <div class="slide-body">
        <div class="rt-sim-wrapper">
          <div class="rt-controls" id="rt-controls">
            <button class="rt-mode-btn active" data-mode="linux">
              <div class="rt-mode-title" style="color:var(--accent-rose)">① 普通 Linux + Python</div>
              <div class="rt-mode-sub">通用分时调度 + GC 停顿 + 缺页中断</div>
            </button>
            <button class="rt-mode-btn" data-mode="rtlinux">
              <div class="rt-mode-title" style="color:var(--accent-amber)">② RT-Linux (PREEMPT_RT) + C++</div>
              <div class="rt-mode-sub">核隔离 + 实时线程 FIFO + 内存锁定</div>
            </button>
            <button class="rt-mode-btn" data-mode="mcu">
              <div class="rt-mode-title" style="color:var(--accent-emerald)">③ MCU + FreeRTOS / 定时器中断</div>
              <div class="rt-mode-sub">硬件中断直驱 + DMA 搬运 + 无虚拟内存</div>
            </button>
          </div>

          <div class="rt-stage">
            <div class="rt-canvas-box">
              <div style="display:flex; justify-content:space-between; align-items:center; font-size:13px;">
                <span style="font-weight:700; color:var(--text-primary);">实时示波器 · 单次控制周期耗时（目标 1000 μs，红线为失控阈值 1500 μs）</span>
                <span id="rt-status-pill" class="tag tag-rose">DEADLINE MISSED · 存在失控风险</span>
              </div>
              <canvas id="rt-canvas" width="760" height="270"></canvas>
            </div>

            <div class="rt-metrics">
              <div class="metric-box">
                <div class="metric-label">最大抖动 (Max Jitter)</div>
                <div class="metric-value" id="rt-max-jitter" style="color:var(--accent-rose)">+4,820 μs</div>
                <div class="metric-desc" id="rt-jitter-desc">GC / 内核抢占引起偶发毛刺</div>
              </div>
              <div class="metric-box">
                <div class="metric-label">超期丢帧率 (Deadline Miss)</div>
                <div class="metric-value" id="rt-miss-rate" style="color:var(--accent-rose)">8.4%</div>
                <div class="metric-desc" id="rt-miss-desc">关节力矩突变、机身高频抖动</div>
              </div>
              <div class="metric-box">
                <div class="metric-label">适用场景</div>
                <div class="metric-desc" id="rt-usecase" style="color:var(--text-primary); font-size:13.5px; font-weight:600; margin-top:2px;">仅适合高层逻辑、日志、非实时 AI 任务</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `,
    remoteControls: {
      title: "远程互动 · 1kHz 示波器环境切换",
      options: [
        { value: "linux", label: "① 普通 Linux + Python（高抖动）" },
        { value: "rtlinux", label: "② RT-Linux + C++（<50μs）" },
        { value: "mcu", label: "③ MCU + FreeRTOS（<2μs 硬实时）" }
      ],
      defaultValue: "linux"
    },
    onMount: (container, registerCleanup, widgetApi) => {
      const canvas = container.querySelector("#rt-canvas");
      const ctx = canvas.getContext("2d");
      const controls = container.querySelectorAll(".rt-mode-btn");
      const statusPill = container.querySelector("#rt-status-pill");
      const maxJitterEl = container.querySelector("#rt-max-jitter");
      const jitterDescEl = container.querySelector("#rt-jitter-desc");
      const missRateEl = container.querySelector("#rt-miss-rate");
      const missDescEl = container.querySelector("#rt-miss-desc");
      const usecaseEl = container.querySelector("#rt-usecase");

      const modes = {
        linux: {
          color: "#fb7185",
          pillClass: "tag tag-rose",
          pillText: "DEADLINE MISSED · 存在失控/抖动风险",
          maxJitter: "+4,800 μs",
          jitterDesc: "后台进程抢占 / Python GC / 缺页中断导致偶发巨幅延迟",
          missRate: "~6–12%",
          missDesc: "高频控制环失稳，机械臂震荡或足式机器人摔倒",
          usecase: "适合上层 AI 推理、任务编排、Web 可视化等软实时任务",
          sample: () => {
            const spike = Math.random() < 0.11 ? (900 + Math.random() * 2400) : 0;
            return 1000 + (Math.random() - 0.3) * 320 + spike;
          }
        },
        rtlinux: {
          color: "#fbbf24",
          pillClass: "tag tag-amber",
          pillText: "SOFT/FIRM RT · 满足 1kHz 控制环",
          maxJitter: "+45 μs",
          jitterDesc: "通过 isolcpus 绑核 + mlockall 锁内存 + 禁用动态内存分配",
          missRate: "< 0.01%",
          missDesc: "可稳定驱动 500Hz–2kHz 整机控制与 EtherCAT 主站",
          usecase: "适合机器人主控实时线程、运动学/MPC 求解与 EtherCAT 主站",
          sample: () => 1000 + (Math.random() - 0.5) * 85 + (Math.random() < 0.05 ? 45 : 0)
        },
        mcu: {
          color: "#34d399",
          pillClass: "tag tag-emerald",
          pillText: "HARD REAL-TIME · 微秒级确定性",
          maxJitter: "< 2 μs",
          jitterDesc: "硬件定时器中断直接触发 + DMA 零 CPU 搬运",
          missRate: "0.00%",
          missDesc: "精准驾驭 20kHz 电机电流环（FOC）与微秒级安全保护",
          usecase: "适合关节驱动、底盘控制、IMU 同步采集与安全看门狗",
          sample: () => 1000 + (Math.random() - 0.5) * 14
        }
      };

      const initMode = (widgetApi && widgetApi.getInitial() && modes[widgetApi.getInitial()]) ? widgetApi.getInitial() : "linux";
      let currentMode = initMode;
      const points = new Array(110).fill(1000);
      let rafId = null;
      let frameCount = 0;

      function applyMode(modeKey, broadcast = false) {
        if (!modes[modeKey]) return;
        currentMode = modeKey;
        const m = modes[modeKey];
        controls.forEach(b => b.classList.toggle("active", b.dataset.mode === modeKey));
        statusPill.className = m.pillClass;
        statusPill.textContent = m.pillText;
        maxJitterEl.textContent = m.maxJitter;
        maxJitterEl.style.color = m.color;
        jitterDescEl.textContent = m.jitterDesc;
        missRateEl.textContent = m.missRate;
        missRateEl.style.color = m.color;
        missDescEl.textContent = m.missDesc;
        usecaseEl.textContent = m.usecase;
        if (broadcast && widgetApi) widgetApi.notify(modeKey);
      }

      controls.forEach(btn => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          applyMode(btn.dataset.mode, true);
        });
      });

      if (widgetApi) {
        widgetApi.registerSetter((val) => applyMode(String(val), false));
      }

      function draw() {
        frameCount++;
        if (frameCount % 3 === 0) {
          points.shift();
          points.push(modes[currentMode].sample());
        }

        const w = canvas.width;
        const h = canvas.height;
        ctx.clearRect(0, 0, w, h);

        // Background grid
        ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
        ctx.lineWidth = 1;
        for (let y = 30; y < h; y += 45) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        }

        // Map value (600..3600 us) to Y
        const mapY = (val) => {
          const clamped = Math.max(600, Math.min(3400, val));
          const ratio = (clamped - 600) / (3400 - 600);
          return h - 24 - ratio * (h - 48);
        };

        // Target 1000us line
        const yTarget = mapY(1000);
        ctx.strokeStyle = "rgba(56, 189, 248, 0.55)";
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(0, yTarget);
        ctx.lineTo(w, yTarget);
        ctx.stroke();

        // Danger threshold 1500us line
        const yDanger = mapY(1500);
        ctx.strokeStyle = "rgba(251, 113, 133, 0.65)";
        ctx.beginPath();
        ctx.moveTo(0, yDanger);
        ctx.lineTo(w, yDanger);
        ctx.stroke();
        ctx.setLineDash([]);

        // Labels
        ctx.fillStyle = "#38bdf8";
        ctx.font = "bold 12px monospace";
        ctx.fillText("目标周期: 1000 μs (1 kHz)", 12, yTarget + 16);
        ctx.fillStyle = "#fb7185";
        ctx.fillText("失控警戒线: 1500 μs", 12, yDanger - 7);

        // Waveform
        const m = modes[currentMode];
        ctx.strokeStyle = m.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        points.forEach((v, i) => {
          const x = (i / (points.length - 1)) * w;
          const y = mapY(v);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        });
        ctx.stroke();

        // Highlight danger spikes
        points.forEach((v, i) => {
          if (v > 1500) {
            const x = (i / (points.length - 1)) * w;
            const y = mapY(v);
            ctx.fillStyle = "#fb7185";
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fill();
          }
        });

        rafId = requestAnimationFrame(draw);
      }

      applyMode(initMode, false);
      rafId = requestAnimationFrame(draw);
      registerCleanup(() => {
        if (rafId) cancelAnimationFrame(rafId);
      });
    }
  },

  /* ========================================================================
     SLIDE 10: EMBEDDED DEEP DIVE 3 - COMMUNICATION BUSES & PROTOCOLS
     ======================================================================== */
  {
    id: 10,
    section: "PART 02",
    sectionName: "硬件嵌入式深潜",
    title: "嵌入式深潜 (3)：机器人的“血管与神经”——通信总线",
    durationMin: 3,
    notes: `
      <p><strong>讲清通信层级（3分钟）：</strong>计算机专业学《计算机网络》主要看 TCP/IP、HTTP，但在机器人内部，距离只有几十厘米，却充满电机强电磁干扰，而且要求确定性低延迟。</p>
      <p>帮大家按“由近到远、由底到上”记住 4 类核心通信：</p>
      <p>1. <strong>板内芯片间</strong>：I2C / SPI / UART（入门单片机必学，SPI 跑 IMU/编码器速度最快）。</p>
      <p>2. <strong>关节与底盘骨干（重点！）</strong>：<strong>CAN / CAN-FD</strong>。差分信号抗干扰极强，汽车和机器人底盘/关节标配。</p>
      <p>3. <strong>高端人形/多臂同步</strong>：<strong>EtherCAT</strong>。一个以太网帧像火车一样飞速穿过所有关节，边走边读写数据，分布时钟同步精度能做到<strong>小于 1 微秒</strong>！</p>
      <p>4. <strong>进程间通信</strong>：<strong>ROS 2 (DDS)</strong> + 零拷贝共享内存（解决高清图像在进程间搬运吃满 CPU 的问题）。</p>
    `,
    render: () => `
      <div class="slide-head">
        <h2 class="slide-title">嵌入式深潜 (3)：机器人的<span class="hl-teal">“血管与神经”</span>——总线与协议</h2>
        <p class="slide-subtitle">跳出 HTTP/TCP 的纯软视角，看懂物理世界强干扰、高实时下的通信选型</p>
      </div>
      <div class="slide-body">
        <table class="data-table">
          <thead>
            <tr>
              <th style="width:17%;">层级 / 协议</th>
              <th style="width:15%;">典型速率</th>
              <th style="width:24%;">在机器人里连什么？</th>
              <th style="width:24%;">核心特点与优势</th>
              <th style="width:20%;">CS 学习要点</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>I2C / SPI / UART</strong><br><span class="tag tag-indigo" style="margin-top:4px;">板内短距</span></td>
              <td><code class="inline-code">100K–50Mbps</code></td>
              <td>IMU 芯片、磁编码器、显示屏、调试串口</td>
              <td>接线简单、芯片原生外设；距离短（通常 &lt; 30cm），抗干扰弱</td>
              <td>看懂时序图、DMA 异步收发、环形缓冲区</td>
            </tr>
            <tr>
              <td><strong>CAN / CAN-FD</strong><br><span class="tag tag-amber" style="margin-top:4px;">工业主力</span></td>
              <td><code class="inline-code">1M / 5–8Mbps</code></td>
              <td>关节电机、底盘轮毂、BMS 电池、传感器节点</td>
              <td><strong>差分双绞线超强抗干扰</strong>、硬件仲裁优先级、支持多节点挂载</td>
              <td>帧 ID 仲裁、SocketCAN、DBC 协议解析与丢帧排查</td>
            </tr>
            <tr>
              <td><strong>EtherCAT</strong><br><span class="tag tag-cyan" style="margin-top:4px;">硬实时王牌</span></td>
              <td><code class="inline-code">100Mbps+</code></td>
              <td>人形机器人全身 30+ 关节、高精度协作臂</td>
              <td><strong>“飞驰帧”边传边处理</strong>，分布式时钟同步精度 <strong>&lt; 1 μs</strong></td>
              <td>SOEM / IgH 主站栈、PDO/SDO 映射、实时网卡驱动</td>
            </tr>
            <tr>
              <td><strong>USB3 / MIPI / Eth</strong><br><span class="tag tag-teal" style="margin-top:4px;">高带宽感知</span></td>
              <td><code class="inline-code">1G–10Gbps</code></td>
              <td>RGB-D 深度相机、激光雷达、多目视觉模组</td>
              <td>吞吐量极大；需配合<strong>硬件触发线</strong>解决多传感器时间同步</td>
              <td>V4L2 / UDP 组播、PTP 时钟同步、带宽与掉帧优化</td>
            </tr>
            <tr>
              <td><strong>ROS 2 (DDS)</strong><br><span class="tag tag-emerald" style="margin-top:4px;">系统中间件</span></td>
              <td><code class="inline-code">进程/多机通信</code></td>
              <td>连接感知、规划、控制、UI 可视化所有模块</td>
              <td>去中心化服务发现、丰富的 QoS 策略、支持<strong>共享内存零拷贝</strong></td>
              <td>QoS 可靠性配置、Intra-process Zero-Copy、序列化开销</td>
            </tr>
          </tbody>
        </table>

        <div class="callout">
          <strong>实用技巧：</strong>嵌入式通信调试最怕“盲猜”，买一个 <strong>30 元的 USB 逻辑分析仪 + CAN 分析仪</strong>，把总线上的每一个 0/1 波形抓出来看，效率比死盯代码高十倍！
        </div>
      </div>
    `
  },

  /* ========================================================================
     SLIDE 11: EMBEDDED DEEP DIVE 4 - MOTOR CONTROL & REAL-WORLD PITFALLS
     ======================================================================== */
  {
    id: 11,
    section: "PART 02",
    sectionName: "硬件嵌入式深潜",
    title: "嵌入式深潜 (4)：电机控制与“课本上不教的工程噩梦”",
    durationMin: 4,
    notes: `
      <p><strong>讲真实一线血泪史（4分钟）：</strong>学生听故事最精神，这里可以穿插 1~2 个你自己亲身踩过的真实硬件坑！</p>
      <p><strong>左侧（电机控制三环）：</strong>简要科普机器人关节的核心——无刷电机 + FOC（磁场定向控制）。从内到外三个闭环：电流环（直接对应力矩，20kHz）→ 速度环（5kHz）→ 位置环（1kHz）。不用讲推导，只要让他们知道“机器人为什么既能有力量又能像人手一样柔顺”靠的就是力矩/阻抗控制。</p>
      <p><strong>右侧（课本不教的 4 个真机噩梦）：</strong></p>
      <p>1. <strong>EMC 电磁干扰</strong>：电机一上电加速，旁边的 USB 相机掉线、串口疯狂吐乱码（大电流开关噪声串进了信号地）。</p>
      <p>2. <strong>时间同步与标定</strong>：代码全对，但机器人抓东西永远偏 2 厘米——手眼标定或延迟没对齐。</p>
      <p>3. <strong>发热与降频</strong>：实验室空调房跑得好好的，装进外壳运行 20 分钟芯片过热降频，帧率腰斩。</p>
      <p>4. <strong>机械结构与线束</strong>：静态完美，手臂一转 180 度线扯松了，偶发重启最难查！</p>
    `,
    render: () => `
      <div class="slide-head">
        <h2 class="slide-title">嵌入式深潜 (4)：电机控制与<span class="hl-amber">课本上不教的工程硬骨头</span></h2>
        <p class="slide-subtitle">代码编译通过只是开始，真正拉开资深工程师与新手差距的，是对物理世界“脏问题”的排查能力</p>
      </div>
      <div class="slide-body">
        <div class="grid-2-weighted">
          <div class="card card-accent-cyan">
            <div class="card-header">
              <div class="card-title">机器人关节核心：FOC 级联控制环</div>
              <span class="tag tag-cyan">从代码到力矩</span>
            </div>
            <svg viewBox="0 0 540 210" width="100%" height="190" aria-label="电机三环控制示意图">
              <!-- Outer Loop: Position -->
              <rect x="8" y="14" width="524" height="182" rx="12" fill="var(--accent-cyan-bg)" stroke="var(--accent-cyan)" stroke-dasharray="5 3"/>
              <text x="22" y="36" fill="var(--accent-cyan)" font-size="13" font-weight="700">位置 / 阻抗环（0.5–1 kHz）· 决定去哪、有多柔顺</text>

              <!-- Middle Loop: Velocity -->
              <rect x="28" y="50" width="484" height="130" rx="10" fill="var(--accent-teal-bg)" stroke="var(--accent-teal)"/>
              <text x="44" y="72" fill="var(--accent-teal)" font-size="13" font-weight="700">速度环（2–5 kHz）· 抑制抖动与负载突变</text>

              <!-- Inner Loop: Current/FOC -->
              <rect x="48" y="88" width="444" height="76" rx="8" fill="var(--accent-amber-bg)" stroke="var(--accent-amber)" stroke-width="1.6"/>
              <text x="64" y="114" fill="var(--accent-amber)" font-size="14" font-weight="800">电流 / 力矩环 · FOC 矢量控制（20–40 kHz）</text>
              <text x="64" y="138" fill="var(--text-secondary)" font-size="12" font-family="monospace">ADC 采样相电流 → Clarke/Park 变换 → PID → SVPWM 驱动三相桥</text>
            </svg>
            <p style="font-size:14px; color:var(--text-secondary); line-height:1.5;">
              <strong>为什么 CS 学生也该懂一点？</strong>了解力矩限幅、编码器零点与控制频率上限，才能写出不“炸机”、不打滑、可柔顺交互的上层控制与嵌入式接口代码。
            </p>
          </div>

          <div class="card card-accent-rose">
            <div class="card-header">
              <div class="card-title">一线工程师 70% 的时间花在哪？</div>
              <span class="tag tag-rose">真实排坑</span>
            </div>
            <ul class="bullet-list rose">
              <li><strong>EMC 电磁干扰</strong>：电机一发力，旁边 USB 相机掉线、串口狂吐乱码（强弱电共地/屏蔽没做好）。</li>
              <li><strong>时间戳不同步</strong>：图像和 IMU 差 20ms，SLAM 直接飘飞，抓取永远慢半拍。</li>
              <li><strong>热节流（Thermal Throttling）</strong>：桌面跑满帧，装进封闭机壳 15 分钟芯片过热降频。</li>
              <li><strong>线束与连接器疲劳</strong>：静态测试 100% 通过，关节反复运动 5 万次后偶发接触不良。</li>
            </ul>
          </div>
        </div>
      </div>
    `
  },

  /* ========================================================================
     SLIDE 12: EDGE AI DEPLOYMENT & SIM2REAL
     ======================================================================== */
  {
    id: 12,
    section: "PART 02",
    sectionName: "软硬协同前沿",
    title: "新趋势：当嵌入式遇见 AI——端侧部署与 Sim2Real",
    durationMin: 3,
    notes: `
      <p><strong>连接硬件嵌入式与 AI 前沿（3分钟）：</strong>现在很多同学纠结“我是做 AI 还是做嵌入式？”其实这两条线正在猛烈合流！</p>
      <p>1. <strong>端侧 AI 部署</strong>：机器人不能一直连着机房里的 A100/H100 显卡干活（网络会断、延迟太高），必须在机身自带的 30W 边缘芯片上跑出 30Hz 推理。这里就需要大量的 <strong>C++、CUDA、TensorRT、INT8 量化和异构流水线优化</strong>。</p>
      <p>2. <strong>Sim2Real 与在环测试（SIL/HIL）</strong>：现代机器人开发不再上来就拿几十万的真机试错，而是先在物理仿真器（MuJoCo/Isaac Lab）里跑通，再接上真实嵌入式板卡做<strong>硬件在环（HIL）测试</strong>，最后部署到真机。</p>
      <p>至此，Part 2 技术拆解结束，下面进入今天最重要、院方最强调的 <strong>Part 3：2025 级 CS 专属学习路径</strong>！</p>
    `,
    render: () => `
      <div class="slide-head">
        <h2 class="slide-title">软硬协同新前沿：<span class="hl-cyan">端侧 AI 部署</span> 与 <span class="hl-teal">Sim2Real</span></h2>
        <p class="slide-subtitle">嵌入式与 AI 正在合流：把大模型塞进 30W 边缘芯片，把仿真策略安全搬上真机</p>
      </div>
      <div class="slide-body">
        <div class="grid-2">
          <div class="card card-accent-cyan">
            <div class="card-header">
              <div class="card-title">端侧推理与算力压榨</div>
              <span class="tag tag-cyan">Edge AI</span>
            </div>
            <ul class="bullet-list">
              <li><strong>现实约束</strong>：机器人随身背的是电池，算力平台通常只有 15W–60W（Jetson Orin / RK3588 / 专用 NPU）。</li>
              <li><strong>核心技术</strong>：模型剪枝蒸馏、FP16 / INT8 量化、<strong>TensorRT / ONNX Runtime</strong> 引擎编译、自定义 CUDA 算子。</li>
              <li><strong>端到端流水线</strong>：相机零拷贝进显存 → GPU 预处理 → 模型推理 → 共享内存发给实时控制核，每一毫秒都要抠。</li>
            </ul>
          </div>

          <div class="card card-accent-teal">
            <div class="card-header">
              <div class="card-title">仿真驱动开发与 HIL 验证</div>
              <span class="tag tag-teal">Sim → HIL → Real</span>
            </div>
            <ul class="bullet-list teal">
              <li><strong>物理仿真器</strong>：MuJoCo、NVIDIA Isaac Lab、Gazebo，先在虚拟世界跑十万次不心疼硬件。</li>
              <li><strong>硬件在环（HIL）</strong>：用真实 MCU/主控板卡接入仿真器，提前暴露通信延迟、内存溢出和协议 Bug。</li>
              <li><strong>弥合 Sim2Real 鸿沟</strong>：对执行器延迟、摩擦、传感器噪声做精准建模（System ID）与域随机化。</li>
            </ul>
          </div>
        </div>

        <div class="card" style="padding: 16px 24px;">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:12px;">
            <div style="text-align:center; flex:1;">
              <div class="tag tag-indigo">STEP 1 · 仿真验证</div>
              <div style="font-size:14px; font-weight:700; margin-top:6px;">MuJoCo / Isaac Lab (SIL)</div>
            </div>
            <div style="color:var(--accent-cyan); font-size:20px; font-weight:900;">→</div>
            <div style="text-align:center; flex:1;">
              <div class="tag tag-amber">STEP 2 · 硬件在环</div>
              <div style="font-size:14px; font-weight:700; margin-top:6px;">真实板卡 + 总线联调 (HIL)</div>
            </div>
            <div style="color:var(--accent-cyan); font-size:20px; font-weight:900;">→</div>
            <div style="text-align:center; flex:1;">
              <div class="tag tag-teal">STEP 3 · 端侧优化</div>
              <div style="font-size:14px; font-weight:700; margin-top:6px;">C++ / TensorRT 量化压延迟</div>
            </div>
            <div style="color:var(--accent-cyan); font-size:20px; font-weight:900;">→</div>
            <div style="text-align:center; flex:1;">
              <div class="tag tag-emerald">STEP 4 · 真机闭环</div>
              <div style="font-size:14px; font-weight:700; margin-top:6px;">数据回流与持续迭代</div>
            </div>
          </div>
        </div>
      </div>
    `
  },

  /* ========================================================================
     SLIDE 13: LEARNING PHILOSOPHY FOR CS UNDERGRADS
     ======================================================================== */
  {
    id: 13,
    section: "PART 03",
    sectionName: "学习路径 · 心法",
    title: "先定心法：2025 级 CS 切入机器人的三大原则",
    durationMin: 3,
    notes: `
      <p><strong>进入本场核心重点——学习路径！（3分钟）</strong></p>
      <p>很多同学听完前面对技术的介绍，第一反应是“哇，东西这么多，我学得完吗？”所以开始贴路线之前，先定 3 条能救命的心法：</p>
      <p>1. <strong>扬长补短，不拼纯硬件画板</strong>：你是 CS 专业，硬件层面做到“看得懂原理图、会查芯片手册、会用仪器抓信号、不接反烧板子”就完全够用，把 80% 精力砸在底层软件、系统与实时工程上。</p>
      <p>2. <strong>项目驱动（PBL）</strong>：千万别立 Flag 说“我先把 800 页 Linux 内核书看完再动手”，保证看三天就弃坑。正确姿势是：<strong>定一个 2 周能动的小项目，卡壳了再去查文档和书</strong>。</p>
      <p>3. <strong>T 型结构</strong>：一横是通用底座（Linux + C++ + ROS 2 + 基础单片机），一竖是在后面三条细分轨道里选一条扎穿！</p>
    `,
    render: () => `
      <div class="slide-head">
        <h2 class="slide-title">先定心法：2025 级 CS 切入机器人的<span class="hl-emerald">三大原则</span></h2>
        <p class="slide-subtitle">机器人知识面极大，正确的学习策略决定了你是“越学越上瘾”还是“从入门到放弃”</p>
      </div>
      <div class="slide-body">
        <div class="grid-3">
          <div class="card card-accent-cyan">
            <div class="card-header">
              <div class="card-title">01 · 守住 CS 主场</div>
              <span class="tag tag-cyan">扬长避短</span>
            </div>
            <p style="font-size:15px; color:var(--text-secondary); line-height:1.6;">
              <strong>不需要</strong>和电子专业拼画 12 层高速 PCB 或模拟电路设计。
            </p>
            <ul class="bullet-list">
              <li>硬件做到：<strong>看得懂原理图、读得懂 Datasheet、会用万用表/逻辑分析仪</strong>。</li>
              <li>把核心壁垒建在：<strong>C/C++、OS、实时架构、通信协议与算法部署</strong>。</li>
            </ul>
          </div>

          <div class="card card-accent-amber">
            <div class="card-header">
              <div class="card-title">02 · 项目驱动学习</div>
              <span class="tag tag-amber">PBL 闭环</span>
            </div>
            <p style="font-size:15px; color:var(--text-secondary); line-height:1.6;">
              拒绝“完美主义式囤课”——不要等学完所有理论再动手。
            </p>
            <ul class="bullet-list amber">
              <li>先买一块开发板或小车，<strong>2 周内让电机转起来</strong>，获取即时正反馈。</li>
              <li>遇到抖动再去学 PID，遇到卡顿再去学 DMA 和 RTOS——<strong>带着问题学效率高十倍</strong>。</li>
            </ul>
          </div>

          <div class="card card-accent-emerald">
            <div class="card-header">
              <div class="card-title">03 · 打造 T 型能力</div>
              <span class="tag tag-emerald">一专多能</span>
            </div>
            <p style="font-size:15px; color:var(--text-secondary); line-height:1.6;">
              一个人不可能精通机器人全栈，本科阶段切忌贪大求全。
            </p>
            <ul class="bullet-list emerald">
              <li><strong>一横（底座）</strong>：Linux + 现代 C++ + 基础 MCU + ROS 2 通用认知。</li>
              <li><strong>一竖（尖刀）</strong>：在 3 条细分轨道里选 1 条深挖到能做出硬核简历项目。</li>
            </ul>
          </div>
        </div>

        <div class="callout emerald">
          <strong>2025 级的黄金时间优势：</strong>现在是 <strong>2026 年 12 月（大二上期末）</strong>——你们刚打完编程基础，离大三暑期实习面试还有整整 <strong>15 个月</strong>，只要节奏踩对，完全足够成长为校招顶配选手！
        </div>
      </div>
    `
  },

  /* ========================================================================
     SLIDE 14: CS COURSEWORK TO ROBOTICS EMBEDDED MAPPING
     ======================================================================== */
  {
    id: 14,
    section: "PART 03",
    sectionName: "学习路径 · 校内课映射",
    title: "别把校内课学成“期末突击”：CS 专业课的机器人用法",
    durationMin: 4,
    notes: `
      <p><strong>把大学课程和工业实战强绑定（4分钟）：</strong>很多大二学生觉得学校开的课太枯燥、跟工作脱节。今天我把你们计算机学院 408 核心课逐一翻译成机器人嵌入式里的真实代码场景！</p>
      <p>指着表格重点强调两门明年要上的王牌课：</p>
      <p>- <strong>计算机组成原理</strong>：不要只背总线带宽计算题，学到中断向量表、DMA、Cache 一致性时，去 STM32 上亲手写一段 DMA 搬运串口数据，你瞬间就悟了！</p>
      <p>- <strong>操作系统</strong>：学到进程调度、互斥锁、优先级反转、虚拟内存时，想想刚才咱们演示的 1kHz 控制环抖动，这门课就是你以后拿高薪的压箱底功夫！</p>
    `,
    render: () => `
      <div class="slide-head">
        <h2 class="slide-title">把专业课变成实战武器：<span class="hl-cyan">CS 培养方案</span> × 机器人映射表</h2>
        <p class="slide-subtitle">你们正在学和下学年要学的核心课，恰恰是机器人硬件嵌入式最底层的内功</p>
      </div>
      <div class="slide-body">
        <table class="data-table">
          <thead>
            <tr>
              <th style="width:20%;">CS 校内核心课</th>
              <th style="width:24%;">容易学偏的方式</th>
              <th style="width:34%;">在机器人硬件嵌入式里的真实用法</th>
              <th style="width:22%;">建议同步小实践</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>C/C++ &amp; 数据结构</strong><br><span class="tag tag-emerald">已学 / 巩固中</span></td>
              <td>只刷 OJ 竞赛题，不管内存与硬件细节</td>
              <td>位运算操作寄存器、<strong>环形队列（RingBuffer）</strong>收发串口/CAN 帧、状态机、零拷贝内存池</td>
              <td>用纯 C 写一个无锁环形缓冲区</td>
            </tr>
            <tr>
              <td><strong>数电 &amp; 组成原理</strong><br><span class="tag tag-cyan">大二核心</span></td>
              <td>死记门电路和指令集应付考试</td>
              <td>看懂芯片手册与时序图、理解<strong>中断向量、DMA、Cache 一致性、MMIO 寄存器映射</strong></td>
              <td>用 STM32 寄存器/HAL 配通定时器与 DMA</td>
            </tr>
            <tr>
              <td><strong>操作系统（OS）</strong><br><span class="tag tag-amber">大三王牌</span></td>
              <td>只背 PV 操作和页面置换八股</td>
              <td><strong>FreeRTOS 任务调度</strong>、优先级反转排查、Linux 字符设备驱动、实时内核与 CPU 绑核</td>
              <td>在 MCU 上用 FreeRTOS 跑 3 个并发任务</td>
            </tr>
            <tr>
              <td><strong>计算机网络</strong><br><span class="tag tag-teal">大三核心</span></td>
              <td>只看 HTTP/TCP 报文头字段</td>
              <td>自定义二进制通信协议（帧头+校验 CRC）、SocketCAN、UDP 实时图传、<strong>ROS 2 DDS 网络发现</strong></td>
              <td>用 Wireshark/抓包工具分析机器人数传</td>
            </tr>
            <tr>
              <td><strong>线代 &amp; 概率论</strong><br><span class="tag tag-indigo">大一大二</span></td>
              <td>只会手算行列式和求特征值</td>
              <td>三维坐标旋转矩阵 / 四元数、<strong>卡尔曼滤波（IMU 姿态融合）</strong>、相机-机械臂手眼标定</td>
              <td>用 Python/C++ 实现简单一维卡尔曼滤波</td>
            </tr>
          </tbody>
        </table>
      </div>
    `
  },

  /* ========================================================================
     SLIDE 15: STAGE 1 - COMMON FOUNDATION (NOW ~ SOPHOMORE SPRING)
     ======================================================================== */
  {
    id: 15,
    section: "PART 03",
    sectionName: "学习路径 · 阶段一",
    title: "阶段一（现在 ～ 大二下）：打通“软硬通用底座”",
    durationMin: 5,
    notes: `
      <p><strong>手把手给大二寒假+大二下任务清单（5分钟）：</strong>这是学生听完立刻就能开始的行动指南。</p>
      <p>强调四个落地动作：</p>
      <p>1. <strong>Linux + 现代 C++</strong>：寒假第一件事，给电脑装个 Ubuntu（或者双系统/WSL2起步，做真机强烈建议双系统），彻底熟悉命令行、Git 和 CMake。</p>
      <p>2. <strong>第一块开发板</strong>：推荐 STM32F1/F4/H7 或 ESP32。不要只停留在点灯，要按顺序打通：GPIO → 定时器 PWM 调速 → 编码器计数 → UART/I2C/SPI → DMA → FreeRTOS。</p>
      <p>3. <strong>30 元神器</strong>：强烈推荐每个 CS 学生花 30 块钱买个 USB 逻辑分析仪（配合开源软件 PulseView），抓一下 I2C 和 UART 波形，你对硬件的恐惧瞬间消失一半！</p>
      <p>4. <strong>阶段里程碑</strong>：大二下结束前，亲手做出一台<strong>闭环 PID 桌面小车 + ROS 2 上位机通信</strong>。能做出这个，你已经超越 80% 同年级学生。</p>
    `,
    render: () => `
      <div class="slide-head">
        <h2 class="slide-title">阶段一（2026寒假 ～ 大二下）：打通<span class="hl-cyan">软硬通用底座</span></h2>
        <p class="slide-subtitle">用 4～6 个月完成从“纯代码玩家”到“能驾驭真实硬件的准工程师”的第一次蜕变</p>
      </div>
      <div class="slide-body">
        <div class="grid-2">
          <div class="card card-accent-cyan">
            <div class="card-header">
              <div class="card-title">软件与工程基本功（寒假立即启动）</div>
              <span class="tag tag-cyan">CS 根基</span>
            </div>
            <ul class="bullet-list">
              <li><strong>Linux 日常化</strong>：安装 Ubuntu（建议双系统），熟练掌握 Bash、权限、串口设备 <code class="inline-code">/dev/ttyUSB*</code>、SSH 远程开发。</li>
              <li><strong>现代 C/C++</strong>：吃透指针、内存布局、结构体对齐、<code class="inline-code">volatile</code>、智能指针、多线程与 <code class="inline-code">std::atomic</code>。</li>
              <li><strong>构建与协作</strong>：彻底告别只会点 IDE 运行按钮，熟练使用 <strong>Git + CMake + GDB</strong> 调试。</li>
              <li><strong>ROS 2 入门</strong>：跑通 Topic / Service / TF 坐标树 / URDF 建模，理解上下位机通信架构。</li>
            </ul>
          </div>

          <div class="card card-accent-amber">
            <div class="card-header">
              <div class="card-title">嵌入式与硬件启蒙（大二下核心）</div>
              <span class="tag tag-amber">硬件破冰</span>
            </div>
            <ul class="bullet-list amber">
              <li><strong>一块主力开发板</strong>：STM32（工业界最通用）或 ESP32，走通 <strong>GPIO → 定时器 PWM → 外部中断 → UART/I2C/SPI → DMA</strong>。</li>
              <li><strong>拥抱 RTOS</strong>：上手 FreeRTOS，理解任务优先级、消息队列、互斥量，告别死等延时。</li>
              <li><strong>极简硬件工具箱</strong>：学会看基础原理图，会用万用表测电压通断，入手一个 <strong>¥30 USB 逻辑分析仪</strong> 抓通信波形。</li>
              <li><strong>基础控制直觉</strong>：亲手调通电机编码器测速与 <strong>PID 闭环调速</strong>（配合 VOFA+ 看实时曲线）。</li>
            </ul>
          </div>
        </div>

        <div class="callout emerald">
          <strong>阶段一验收里程碑（2027 年 6 月前）：</strong>亲手做出一台<strong>下位机 STM32（FreeRTOS + PID 闭环 + IMU 读取）+ 上位机 Ubuntu（ROS 2 键盘/手柄控制 + 里程计可视化）</strong>的桌面移动小车！
        </div>
      </div>
    `
  },

  /* ========================================================================
     SLIDE 16: STAGE 2 - INTERACTIVE 3-TRACK SELECTOR
     ======================================================================== */
  {
    id: 16,
    section: "PART 03",
    sectionName: "学习路径 · 阶段二",
    title: "阶段二（大二暑假 ～ 大三）：选定你的垂直细分轨道",
    durationMin: 6,
    notes: `
      <p><strong>核心互动分流页（6分钟）：</strong>打完通用底座后，大二暑假到大三上，必须根据个人兴趣选一条主攻轨道，形成核心简历亮点！</p>
      <p>现场依次点击三条轨道卡片，给学生对比清楚：</p>
      <p>- <strong>轨道 A（底层嵌入式与实时系统）</strong>：我的老本行，最硬核、抗周期能力最强，越老越吃香，适合喜欢钻研 OS、内核、芯片和总线的同学。</p>
      <p>- <strong>轨道 B（机器人系统、中间件与控制部署）</strong>：目前机器人公司校招人数最多的岗位方向，要求 C++ 工程架构极强，连接算法和硬件的枢纽。</p>
      <p>- <strong>轨道 C（边缘 AI 部署与具身系统）</strong>：最贴近当下具身智能风口，但走的是“硬核工程部署路线”而非纯炼丹，竞争比纯算法岗友好得多，薪资同样很高。</p>
      <p>提醒学生：<strong>不要焦虑选错，这三条轨道底层 60% 技能互通，选一个你最有兴奋感的方向先干出硬核项目！</strong></p>
    `,
    render: () => `
      <div class="slide-head">
        <h2 class="slide-title">阶段二（大二暑假 ～ 大三）：选定你的<span class="hl-amber">垂直细分轨道</span>（点击切换）</h2>
        <p class="slide-subtitle">根据个人兴趣选定 1 条主线扎深，构建简历上不可替代的“尖刀项目”</p>
      </div>
      <div class="slide-body">
        <div class="track-tabs" id="track-tabs"></div>
        <div class="track-detail-grid" id="track-detail"></div>
      </div>
    `,
    remoteControls: {
      title: "远程互动 · 三条细分轨道切换",
      options: [
        { value: 0, label: "轨道 A · 底层嵌入式与实时系统" },
        { value: 1, label: "轨道 B · 系统中间件与控制部署" },
        { value: 2, label: "轨道 C · 边缘 AI 与具身系统" }
      ],
      defaultValue: 0
    },
    onMount: (container, registerCleanup, widgetApi) => {
      const tabsEl = container.querySelector("#track-tabs");
      const detailEl = container.querySelector("#track-detail");
      const tracks = window.INTERACTIVE_DATA.tracks;
      let activeIdx = (widgetApi && widgetApi.getInitial() !== undefined) ? Number(widgetApi.getInitial()) : 0;

      function renderTracks() {
        tabsEl.innerHTML = tracks.map((t, i) => `
          <button class="track-tab-btn ${i === activeIdx ? "active" : ""}" data-idx="${i}">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
              <span style="font-size:15.5px; font-weight:800;">${t.title}</span>
            </div>
            <span class="tag tag-${t.accent}">${t.tag}</span>
          </button>
        `).join("");

        const cur = tracks[activeIdx];
        detailEl.innerHTML = `
          <div class="card card-accent-${cur.accent}">
            <div class="card-header">
              <div class="card-title">核心技能树（大三重点攻克）</div>
              <span class="tag tag-${cur.accent}">DEEP DIVE</span>
            </div>
            <p style="font-size:14px; color:var(--text-muted);">适合画像：${cur.who}</p>
            <ul class="bullet-list ${cur.accent}">
              ${cur.skills.map(s => `<li>${s}</li>`).join("")}
            </ul>
          </div>

          <div style="display:flex; flex-direction:column; gap:14px;">
            <div class="card" style="flex:1;">
              <div class="card-title" style="font-size:16.5px;">对应校招核心岗位</div>
              <div style="display:flex; flex-direction:column; gap:8px; margin-top:4px;">
                ${cur.roles.map(r => `<div style="padding:9px 12px; border-radius:8px; background:var(--bg-surface-2); border:1px solid var(--border); font-size:14.5px; font-weight:700; color:var(--text-primary);">▸ ${r}</div>`).join("")}
              </div>
            </div>
            <div class="callout emerald" style="font-size:14px;">
              <strong>${cur.project}</strong>
            </div>
          </div>
        `;

        tabsEl.querySelectorAll(".track-tab-btn").forEach(btn => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            activeIdx = Number(btn.dataset.idx);
            renderTracks();
            if (widgetApi) widgetApi.notify(activeIdx);
          });
        });
      }

      if (widgetApi) {
        widgetApi.registerSetter((val) => {
          const n = Number(val);
          if (n >= 0 && n < tracks.length) {
            activeIdx = n;
            renderTracks();
          }
        });
      }

      renderTracks();
    }
  },

  /* ========================================================================
     SLIDE 17: STAGE 3 - BUDGET HARDWARE LADDER, COMPETITIONS & INTERNSHIPS
     ======================================================================== */
  {
    id: 17,
    section: "PART 03",
    sectionName: "学习路径 · 阶段三",
    title: "阶段三（大三 ～ 大四）：学生党硬件阶梯与高含金量履历",
    durationMin: 4,
    notes: `
      <p><strong>解决“没钱买贵硬件”的痛点（4分钟）：</strong>学生经常问“机器人硬件动辄几万块，本科生玩得起吗？”其实根本不需要花大钱！</p>
      <p>给出三层极其务实的预算阶梯：</p>
      <p>- <strong>入门级（100~300元）</strong>：STM32/ESP32 + 逻辑分析仪 + 编码器电机，大二寒假就能玩转。</p>
      <p>- <strong>进阶级（500~1500元）</strong>：RK3588 开发板（如香橙派）或二手 Jetson + 激光雷达跑 SLAM；或者现在非常火的 HuggingFace <strong>LeRobot SO-100/SO-101 开源低成本机械臂</strong>，一千多块就能体验具身数据采集和模仿学习！</p>
      <p>- <strong>免费蹭顶级平台</strong>：一定要<strong>进实验室、进校队（RoboMaster/智能车）</strong>，用学校的经费和真机练手！</p>
      <p>右侧强调<strong>简历含金量公式</strong>：硬核竞赛 + 实验室真机 + 大三暑假实习 + 有深度复盘的 GitHub。</p>
    `,
    render: () => `
      <div class="slide-head">
        <h2 class="slide-title">阶段三（大三 ～ 大四）：<span class="hl-teal">低成本硬件阶梯</span>与高含金量履历</h2>
        <p class="slide-subtitle">不用花几万块也能做出硬核机器人项目，学会“个人低成本练手 + 善用学校与开源平台”</p>
      </div>
      <div class="slide-body">
        <div class="grid-2">
          <div class="card card-accent-amber">
            <div class="card-header">
              <div class="card-title">学生党硬件实战三阶梯</div>
              <span class="tag tag-amber">性价比指南</span>
            </div>
            <ul class="bullet-list amber">
              <li><strong>L1 入门级（¥100–300）</strong>：STM32/ESP32 核心板 + 编码器减速电机 + MPU6050/BMI088 + 逻辑分析仪 → 玩转底层外设、RTOS、PID。</li>
              <li><strong>L2 进阶级（¥500–1,500）</strong>：香橙派 RK3588 / 树莓派 5 + 单线激光雷达跑 ROS 2 SLAM；或开源低成本双臂（如 <strong>LeRobot SO-100/101</strong>）体验具身操作闭环。</li>
              <li><strong>L3 校队/实验室级（免费蹭资源！）</strong>：早进机器人社团/课题组，接触 Jetson Orin、机械臂、四足机器人、示波器与真实产线级设备。</li>
            </ul>
          </div>

          <div class="card card-accent-emerald">
            <div class="card-header">
              <div class="card-title">拉开秋招/保研差距的三大抓手</div>
              <span class="tag tag-emerald">履历跃迁</span>
            </div>
            <ul class="bullet-list emerald">
              <li><strong>高含金量竞赛</strong>：<strong>RoboMaster 机甲大师</strong>、全国大学生智能车、嵌入式芯片与系统设计竞赛、RoboCup——极速锻造高压下的软硬联调与团队协作能力。</li>
              <li><strong>高质量开源与记录</strong>：GitHub 上放结构清晰、带架构图、带演示视频、带 <strong>Bug 排查复盘文档</strong>的项目，比十张空洞证书都管用。</li>
              <li><strong>大三暑假实习（黄金窗口）</strong>：2028 年春季全力冲刺机器人企业/研究院暑期实习，真正见识量产代码规范与 HIL 测试流程。</li>
            </ul>
          </div>
        </div>

        <div class="callout">
          <strong>面试杀手锏：</strong>不要只展示“我做出来了”，更要讲清楚<strong>“我遇到了什么性能/硬件瓶颈（如延迟 15ms、CAN 丢帧、电机震荡）→ 我怎么定量分析定位 → 最终优化了多少”</strong>。
        </div>
      </div>
    `
  },

  /* ========================================================================
     SLIDE 18: INTERACTIVE 2025-COHORT 4-YEAR TIMELINE
     ======================================================================== */
  {
    id: 18,
    section: "PART 03",
    sectionName: "学习路径 · 时间总览",
    title: "2025 级 CS 专属时间轴：从今晚到毕业（点击各学期）",
    durationMin: 4,
    notes: `
      <p><strong>全景串联（4分钟）：</strong>这是一张专门按你们 <strong>2025 级</strong>真实日历排好的成长路线图（从 2026 寒假一直到 2028 暑假实习和大四毕业）。</p>
      <p>现场点几个关键节点带大家看节奏：<strong>2026 寒假（现在就能启动）→ 2027 暑假（第一次重大分水岭）→ 2028 春季（暑期实习面试窗口）</strong>。</p>
      <p>建议大家把这一页拍个照，或者课后直接把这套 HTML 幻灯片发给班群，每个学期初拿出来对照打勾！</p>
    `,
    render: () => `
      <div class="slide-head">
        <h2 class="slide-title">2025 级 CS 成长时间轴：<span class="hl-cyan">从 2026 寒假到毕业</span>（点击查看节点）</h2>
        <p class="slide-subtitle">把宏大的目标拆成 6 个清晰可控的学期冲刺，每一步都有明确的交付里程碑</p>
      </div>
      <div class="slide-body">
        <div class="timeline-nodes" id="timeline-nodes"></div>
        <div class="timeline-panel" id="timeline-panel"></div>
      </div>
    `,
    remoteControls: {
      title: "远程互动 · 2025 级学期时间轴切换",
      options: [
        { value: 0, label: "2026 寒假 · 破冰启蒙" },
        { value: 1, label: "2027 春季 · 软硬底座" },
        { value: 2, label: "2027 暑假 · 竞赛选轨" },
        { value: 3, label: "2027 秋季 · 硬核进阶" },
        { value: 4, label: "2028 春季 · 冲刺实习" },
        { value: 5, label: "2028 暑～大四 · 落地" }
      ],
      defaultValue: 0
    },
    onMount: (container, registerCleanup, widgetApi) => {
      const nodesEl = container.querySelector("#timeline-nodes");
      const panelEl = container.querySelector("#timeline-panel");
      const items = window.INTERACTIVE_DATA.timeline;
      let activeIdx = (widgetApi && widgetApi.getInitial() !== undefined) ? Number(widgetApi.getInitial()) : 0;

      function renderTimeline() {
        nodesEl.innerHTML = items.map((it, i) => `
          <button class="timeline-node ${i === activeIdx ? "active" : ""}" data-idx="${i}">
            <div class="timeline-term">${it.term}</div>
            <div class="timeline-name">${it.name}</div>
            <div class="timeline-tag">${it.tag}</div>
          </button>
        `).join("");

        const cur = items[activeIdx];
        panelEl.innerHTML = `
          <div style="display:flex; flex-direction:column; gap:14px;">
            <div style="display:flex; align-items:center; gap:10px;">
              <span class="tag tag-cyan">${cur.term}</span>
              <span style="font-size:21px; font-weight:800; color:var(--text-primary);">${cur.name}</span>
              <span style="font-size:13.5px; color:var(--text-muted);">（${cur.tag}）</span>
            </div>
            <div style="font-size:15px; color:var(--accent-amber); font-weight:700;">本阶段核心目标：${cur.focus}</div>
            <ul class="bullet-list" style="margin-top:2px;">
              ${cur.todos.map(t => `<li>${t}</li>`).join("")}
            </ul>
          </div>
          <div style="display:flex; flex-direction:column; justify-content:space-between; gap:14px; background:var(--bg-surface-2); border:1px solid var(--border); border-radius:12px; padding:18px 20px;">
            <div>
              <div class="tag tag-emerald" style="margin-bottom:10px;">验收标准 · MILESTONE</div>
              <p style="font-size:16px; font-weight:700; line-height:1.6; color:var(--text-primary);">${cur.milestone}</p>
            </div>
            <div style="font-size:13px; color:var(--text-muted); border-top:1px solid var(--border); padding-top:10px;">
              提示：点击上方任意时间节点切换查看（当前 ${activeIdx + 1} / ${items.length}）
            </div>
          </div>
        `;

        nodesEl.querySelectorAll(".timeline-node").forEach(btn => {
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            activeIdx = Number(btn.dataset.idx);
            renderTimeline();
            if (widgetApi) widgetApi.notify(activeIdx);
          });
        });
      }

      if (widgetApi) {
        widgetApi.registerSetter((val) => {
          const n = Number(val);
          if (n >= 0 && n < items.length) {
            activeIdx = n;
            renderTimeline();
          }
        });
      }

      renderTimeline();
    }
  },

  /* ========================================================================
     SLIDE 19: CURATED RESOURCE LIST
     ======================================================================== */
  {
    id: 19,
    section: "PART 03",
    sectionName: "学习路径 · 资源清单",
    title: "拿来就用：精选学习资源与工程调试神器",
    durationMin: 3,
    notes: `
      <p><strong>干货清单（3分钟）：</strong>帮大家省去全网找资料的时间，每一项都是业内口碑极好、我亲自验证过的经典资源。</p>
      <p>特别安利第四张卡片里的<strong>调试工具</strong>：<strong>VOFA+</strong>（调 PID 时看实时波形神器）、<strong>PulseView + 逻辑分析仪</strong>（抓 SPI/I2C/UART 波形）、<strong>Foxglove Studio</strong>（可视化机器人点云/图像/传感器曲线，工业界标配）。工具选对了，学习幸福感直接翻倍！</p>
    `,
    render: () => `
      <div class="slide-head">
        <h2 class="slide-title">拿来就用：<span class="hl-emerald">精选学习资源</span>与一线调试神器</h2>
        <p class="slide-subtitle">拒绝海量收藏夹吃灰，每个方向只留最经典、最能快速上手的少数精品</p>
      </div>
      <div class="slide-body">
        <div class="grid-2">
          <div class="card card-accent-cyan">
            <div class="card-header">
              <div class="card-title">嵌入式与 Linux 底层</div>
              <span class="tag tag-cyan">硬件入门必看</span>
            </div>
            <ul class="bullet-list">
              <li><strong>STM32 入门</strong>：江协科技 / 正点原子 / 野火实战视频（快速上手外设），进阶看 <em>Mastering STM32</em> + 官方 RM 参考手册。</li>
              <li><strong>RTOS</strong>：FreeRTOS 官方英文文档 + 韦东山 FreeRTOS 源码剖析。</li>
              <li><strong>嵌入式 Linux</strong>：韦东山 / 正点原子 Linux 驱动教程、《Linux 设备驱动开发详解》。</li>
              <li><strong>现代 C++</strong>：<em>Effective Modern C++</em> + <em>C++ Concurrency in Action</em>。</li>
            </ul>
          </div>

          <div class="card card-accent-teal">
            <div class="card-header">
              <div class="card-title">机器人学与开源生态</div>
              <span class="tag tag-teal">系统与前沿</span>
            </div>
            <ul class="bullet-list teal">
              <li><strong>ROS 2 实践</strong>：鱼香 ROS（中文最佳动手教程）+ ROS 2 官方文档 + <code class="inline-code">ros2_control</code> / <code class="inline-code">Nav2</code>。</li>
              <li><strong>理论经典</strong>：<em>Modern Robotics</em>（Lynch &amp; Park，配套免费视频）、台大林沛群《机器人学》、高翔《视觉 SLAM 十四讲》。</li>
              <li><strong>高星动手开源</strong>：<strong>SimpleFOC</strong>（开源无刷驱动）、<strong>MuJoCo</strong>、<strong>NVIDIA Isaac Lab</strong>、HuggingFace <strong>LeRobot</strong>。</li>
            </ul>
          </div>
        </div>

        <div class="card card-accent-amber" style="padding: 15px 22px;">
          <div class="card-header">
            <div class="card-title" style="font-size:17px;">一线工程师私藏“调试神器”（早用早爽）</div>
            <span class="tag tag-amber">DEBUG TOOLKIT</span>
          </div>
          <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap:12px;">
            <div style="background:var(--bg-surface-2); padding:10px 12px; border-radius:10px; border:1px solid var(--border);">
              <strong style="color:var(--accent-cyan); font-size:14.5px;">PulseView + 逻辑分析仪</strong>
              <p style="font-size:12.5px; color:var(--text-muted); margin-top:4px;">¥30 硬件即可抓取 I2C/SPI/UART 真实电平时序</p>
            </div>
            <div style="background:var(--bg-surface-2); padding:10px 12px; border-radius:10px; border:1px solid var(--border);">
              <strong style="color:var(--accent-amber); font-size:14.5px;">VOFA+ 上位机</strong>
              <p style="font-size:12.5px; color:var(--text-muted); margin-top:4px;">串口实时高速波形绘图，调 PID 与 IMU 滤波神器</p>
            </div>
            <div style="background:var(--bg-surface-2); padding:10px 12px; border-radius:10px; border:1px solid var(--border);">
              <strong style="color:var(--accent-teal); font-size:14.5px;">Foxglove Studio</strong>
              <p style="font-size:12.5px; color:var(--text-muted); margin-top:4px;">现代化机器人数据可视化与 MCAP 录包回放平台</p>
            </div>
            <div style="background:var(--bg-surface-2); padding:10px 12px; border-radius:10px; border:1px solid var(--border);">
              <strong style="color:var(--accent-emerald); font-size:14.5px;">Perf / FlameGraph</strong>
              <p style="font-size:12.5px; color:var(--text-muted); margin-top:4px;">Linux 性能火焰图分析，精准揪出 CPU 与延迟瓶颈</p>
            </div>
          </div>
        </div>
      </div>
    `
  },

  /* ========================================================================
     SLIDE 20: 5 COMMON PITFALLS FOR UNDERGRADS
     ======================================================================== */
  {
    id: 20,
    section: "PART 03",
    sectionName: "学习路径 · 避坑指南",
    title: "过来人的大实话：本科生最容易踩的 5 个坑",
    durationMin: 3,
    notes: `
      <p><strong>接地气收尾学习路径（3分钟）：</strong>这 5 个坑几乎每个走机器人路线的学生都踩过一两个，今天提前给大家排雷。</p>
      <p>重点点出第 2 条和第 3 条：不要以为 AI 时代基础不重要了，恰恰相反，<strong>用 AI 写代码越来越容易，但审核 AI 写的底层驱动、定位真机并发和硬件 Bug，全靠你自己扎实的底层功底</strong>！</p>
    `,
    render: () => `
      <div class="slide-head">
        <h2 class="slide-title">过来人的大实话：本科生最容易踩的 <span class="hl-rose">5 个坑</span></h2>
        <p class="slide-subtitle">避开这些低效陷阱，比盲目熬夜刷网课重要十倍</p>
      </div>
      <div class="slide-body">
        <div class="pitfall-list">
          <div class="pitfall-row">
            <div class="pitfall-num">01</div>
            <div class="pitfall-bad">囤积症：网盘存满 500G 教程，开发板买来吃灰<small>看视频产生“我学会了”的错觉，一敲代码全懵</small></div>
            <div class="pitfall-fix">✓ <strong>解法：</strong>强制设定 2 周小 Demo 截止日，每看 1 小时教程必须写 3 小时代码调试。</div>
          </div>
          <div class="pitfall-row">
            <div class="pitfall-num">02</div>
            <div class="pitfall-bad">忽视基本功：盲目追最新大模型，轻视 C++ 与 OS<small>面试第一关挂在指针、多线程、死锁和内存泄漏</small></div>
            <div class="pitfall-fix">✓ <strong>解法：</strong>热点每年换，底层管十年；现代 C++、Linux、OS 是所有机器人岗的压舱石。</div>
          </div>
          <div class="pitfall-row">
            <div class="pitfall-num">03</div>
            <div class="pitfall-bad">假动手：把“跑通别人的开源库”当成自己会了<small>一问原理、参数调优和异常排查瞬间露馅</small></div>
            <div class="pitfall-fix">✓ <strong>解法：</strong>尝试改源码、做性能基准测试（Benchmark）、故意制造故障再定位修复。</div>
          </div>
          <div class="pitfall-row">
            <div class="pitfall-num">04</div>
            <div class="pitfall-bad">单打独斗：试图一个人包揽机械、电路和全栈算法<small>精力被耗干，做出来的东西处处半吊子</small></div>
            <div class="pitfall-fix">✓ <strong>解法：</strong>尽早去社团和竞赛认识机械、自动化、电子的队友，在协作中深耕你的模块。</div>
          </div>
          <div class="pitfall-row">
            <div class="pitfall-num">05</div>
            <div class="pitfall-bad">只读二手中文搬运，不敢看英文手册与源码<small>机器人领域迭代极快，二手博客往往过时且有错</small></div>
            <div class="pitfall-fix">✓ <strong>解法：</strong>善用 AI 辅助阅读，养成直接啃芯片 Datasheet、官方文档和 GitHub Issue 的习惯。</div>
          </div>
        </div>
      </div>
    `
  },

  /* ========================================================================
     SLIDE 21: CLOSING INSPIRATION
     ======================================================================== */
  {
    id: 21,
    section: "CLOSING",
    sectionName: "结语",
    title: "属于软硬结合一代的最好时代",
    durationMin: 2,
    isHero: true,
    notes: `
      <p><strong>情感升华收尾（2分钟）：</strong>用两分钟给大家打打气。</p>
      <p>我们正在见证一个历史性时刻：过去二十年是互联网把信息连在一起，未来二十年是人工智能和机器人改造物理世界。</p>
      <p>作为 2025 级计算机专业的同学，你们站在大二这个最美好的起点上。当你第一次写下几百行 C++ 代码，烧录进芯片，看着眼前的电机精准启动、机械臂稳稳抓起物体、小车在走廊里自主避开障碍的那一刻——那种<strong>让代码突破屏幕、撬动真实物理世界</strong>的成就感，是任何纯软件开发都无法替代的！</p>
      <p>接下来把时间交给同学们，欢迎大家随便提问！</p>
    `,
    render: () => `
      <div class="hero-layout" style="justify-content:center; gap:36px; text-align:center; align-items:center;">
        <div class="hero-pill">MAKE CODE MOVE THE PHYSICAL WORLD</div>
        <h1 class="hero-title" style="font-size:44px; max-width:960px;">
          纯软件的边界正在被 AI 重塑，<br />
          而把代码写进<span class="gradient-text">物理世界</span>的能力，拥有最深的护城河
        </h1>
        <p class="hero-desc" style="max-width:820px; font-size:20px;">
          大二刚刚好，一切都来得及。<br />
          这个寒假，装上 Ubuntu，买一块开发板和逻辑分析仪，<br />
          <strong>点亮属于你的第一颗 LED，驱动你的第一台电机！</strong>
        </p>
        <div style="display:flex; gap:14px; margin-top:8px;">
          <div class="hero-chip"><b>STEP 1</b> 装上 Ubuntu &amp; C++ 环境</div>
          <div class="hero-chip"><b>STEP 2</b> 入手 STM32 / ESP32 + 逻辑分析仪</div>
          <div class="hero-chip"><b>STEP 3</b> 做出第一台闭环小车</div>
        </div>
      </div>
    `
  },

  /* ========================================================================
     SLIDE 22: Q&A
     ======================================================================== */
  {
    id: 22,
    section: "Q&A",
    sectionName: "互动交流",
    title: "Q&A · 自由交流时间",
    durationMin: 10,
    notes: `
      <p><strong>Q&A 环节（10–15分钟）：</strong>把屏幕留在这页，上面的 6 个话题卡片是专门用来防止冷场的——如果前 10 秒没人举手，可以主动笑着说：“我看屏幕上这几个问题里，大家对哪一个最感兴趣？比如保研读研还是直接就业？或者硬件嵌入式到底卷不卷、薪资怎么样？”通常马上就会有同学举手打开话匣子！</p>
      <p><strong>收尾提醒：</strong>如果院方或班长需要，可以把这套离线网页 PPT 文件夹直接打包发给学生，方便他们点开互动路线图和资源清单复习。</p>
    `,
    render: () => `
      <div class="slide-head">
        <h2 class="slide-title"><span class="hl-cyan">Q &amp; A</span> · 互动交流时间</h2>
        <p class="slide-subtitle">任何关于机器人行业、硬件嵌入式、竞赛选课、实习保研的问题，欢迎直接举手提问！</p>
      </div>
      <div class="slide-body">
        <div class="grid-3">
          <div class="card card-accent-cyan">
            <div class="card-title">01 · 升学 vs 就业</div>
            <p style="font-size:14.5px; color:var(--text-secondary); line-height:1.6;">做机器人硬件嵌入式 / 系统开发，本科直接就业还是考研/保研更好？硕士阶段优势在哪？</p>
          </div>
          <div class="card card-accent-teal">
            <div class="card-title">02 · 行业薪资与加班</div>
            <p style="font-size:14.5px; color:var(--text-secondary); line-height:1.6;">机器人公司（大厂 vs 具身创业公司 vs 芯片原厂）的真实工作日常、技术成长与待遇差异？</p>
          </div>
          <div class="card card-accent-amber">
            <div class="card-title">03 · 零基础硬件恐惧</div>
            <p style="font-size:14.5px; color:var(--text-secondary); line-height:1.6;">计算机专业没学过模电，买板子怕烧掉怎么办？第一步具体买什么型号最不踩坑？</p>
          </div>
          <div class="card card-accent-emerald">
            <div class="card-title">04 · AI 编程工具冲击</div>
            <p style="font-size:14.5px; color:var(--text-secondary); line-height:1.6;">现在大模型写代码这么强，我们学嵌入式和 C++ 应该怎么配合 AI 工具，避免被替代？</p>
          </div>
          <div class="card card-accent-indigo">
            <div class="card-title">05 · 竞赛与绩点平衡</div>
            <p style="font-size:14.5px; color:var(--text-secondary); line-height:1.6;">大二下课业变重，怎么平衡 GPA、打 RoboMaster/智能车竞赛和自己做项目？</p>
          </div>
          <div class="card card-accent-rose">
            <div class="card-title">06 · 实习与简历准备</div>
            <p style="font-size:14.5px; color:var(--text-secondary); line-height:1.6;">大三找机器人嵌入式暑期实习，简历上放什么项目最容易过筛？面试高频考察什么？</p>
          </div>
        </div>

        <div class="callout emerald" style="text-align:center;">
          感谢 2025 级计算机专业各位老师与同学的聆听！祝大家在机器人与硬科技的世界里玩得尽兴、走得长远！
        </div>
      </div>
    `
  }
];
