# Obsidian Flow - Premium Work Management Dashboard

Một dashboard quản lý công việc hiện đại, cao cấp với thiết kế "Obsidian Flow" - kết hợp giữa tính tối giản và các yếu tố thị giác sâu sắc.

## ✨ Tính năng chính

### 🎯 Smart Capture với NLP
- Nhập công việc bằng ngôn ngữ tự nhiên
- Tự động parse: deadline, priority, labels, project
- Ví dụ: `"Gửi báo cáo cho sếp vào 2h chiều mai p:cao"`

### 📊 Weekly Velocity Chart
- Biểu đồ heatmap hiển thị tải trọng công việc theo tuần
- Màu sắc thể hiện mức độ hoàn thành
- Toggle giữa "Tuần này" và "Tuần sau"

### 🎨 Deep Work Widget
- Circular progress indicator với Pomodoro timer
- Màu sắc thay đổi theo tiến độ (Teal → Gold → Orange)
- Theo dõi thời gian tập trung

### 📋 Task Management
- Card-based task list với glassmorphism
- Focus states với glow effects
- Priority badges (Cao, Trung bình, Thấp)
- Completion animations

### 🔮 The Pipeline
- Hiển thị 3-5 milestones sắp tới
- Orange diamond bullets
- Due date tracking

### ⌨️ Keyboard Shortcuts
- `Cmd/Ctrl + K`: Focus vào Smart Capture
- `Cmd/Ctrl + Shift + F`: Toggle Focus Mode
- `Escape`: Thoát Focus Mode

### 🎭 Focus Mode
- Ẩn sidebar và weekly panel
- Tập trung hoàn toàn vào công việc hiện tại

## 🛠️ Tech Stack

- **React 18+** với **Vite**
- **TypeScript**
- **Tailwind CSS** (latest) với custom configuration
- **Zustand** - State management
- **Framer Motion** - Animations
- **date-fns** - Date utilities
- **Lucide React** - Icons
- **localStorage** - Data persistence

## 🚀 Cài đặt và chạy

```bash
# Cài đặt dependencies
npm install

# Chạy dev server
npm run dev

# Build production
npm run build
```

## 🎨 Design System

### Color Palette
- **Background**: Deep Charcoal (#121212)
- **Primary Accent**: Electric Teal (#00C2CB)
- **Secondary Accent**: Sunset Orange (#FF5F3D)
- **Premium Accent**: Champagne Gold (#D4AF37)

### Typography
- **Font**: Inter (Google Fonts)
- **Weights**: 400, 500, 600, 700

### Effects
- **Glassmorphism**: `backdrop-blur-xl bg-white/5`
- **Glow Effects**: Custom shadows với rgba colors
- **Gradients**: Subtle transitions cho buttons và progress bars

## 📁 Cấu trúc Project

```
src/
├── components/
│   ├── layout/          # Sidebar, MainContent, WeeklyPanel
│   ├── tasks/           # TaskCard, TaskList, SmartCapture
│   ├── charts/          # WeeklyVelocityChart, DeepWorkWidget
│   └── ui/              # GlassCard, ToggleSwitch
├── lib/
│   ├── nlp-parser.ts    # Natural language parsing
│   ├── date-utils.ts    # Date formatting utilities
│   └── storage.ts       # localStorage persistence
├── store/
│   └── useTaskStore.ts  # Zustand store
├── types/
│   └── index.ts         # TypeScript types
└── hooks/
    └── useKeyboardShortcuts.ts
```

## 💡 Sử dụng Smart Capture

Smart Capture hỗ trợ các pattern sau:

- **Priority**: `p:cao`, `priority:high`, `ưu tiên: cao`
- **Date/Time**: `vào 2h chiều mai`, `thứ 5`, `ngày 15/12`
- **Labels**: `#marketing`, `#urgent`
- **Project**: `project: Q3`, `@project-name`
- **Time Estimate**: `30m`, `2h`

## 🎯 Roadmap

- [ ] Drag & drop task reordering
- [ ] Project management views
- [ ] Label filtering
- [ ] Backend API integration
- [ ] Multi-user support
- [ ] Mobile responsive improvements

## 📝 License

MIT
