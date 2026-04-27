import { useState, useEffect, useMemo } from 'react';
import { 
  Plus, 
  Search, 
  Trash2, 
  Tag as TagIcon, 
  Clock, 
  X, 
  StickyNote,
  Hash,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Types ---
type Note = {
  id: number;
  title: string;
  body: string;
  tags: string[];
  updatedAt: string;
};

// --- Constants ---
const STORAGE_KEY = "mymemo.notes";

const INITIAL_NOTES: Note[] = [
  {
    id: 1,
    title: "시안 작업 가이드",
    body: "브랜드 컬러 가이드와 인터랙션 가이드라인을 준수하여 시안 작업을 진행하세요. 메인 컬러는 #3B82F6입니다.",
    tags: ["디자인", "가이드"],
    updatedAt: new Date().toISOString(),
  },
  {
    id: 2,
    title: "읽어야 할 책 리스트",
    body: "1. 클린 코드\n2. 리팩터링\n3. 디자인 패턴\n매달 한 권씩 읽기 목표.",
    tags: ["독서", "자기개발"],
    updatedAt: new Date().toISOString(),
  },
  {
    id: 3,
    title: "프로젝트 아이디어",
    body: "실시간 협업이 가능한 칸반 보드 툴. 드래그 앤 드롭과 다크모드 지원 필수.",
    tags: ["업무", "개발"],
    updatedAt: new Date().toISOString(),
  },
];

// --- Main Application ---
export default function App() {
  // State
  const [notes, setNotes] = useState<Note[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  // Form State
  const [titleInput, setTitleInput] = useState("");
  const [bodyInput, setBodyInput] = useState("");
  const [tagsInput, setTagsInput] = useState("");

  // Load Initial Data
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setNotes(JSON.parse(saved));
      } catch (e) {
        setNotes(INITIAL_NOTES);
      }
    } else {
      setNotes(INITIAL_NOTES);
    }
    setIsLoaded(true);
  }, []);

  // Save to LocalStorage
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    }
  }, [notes, isLoaded]);

  // Derived Data
  const tagsWithCount = useMemo(() => {
    const counts: Record<string, number> = {};
    notes.forEach(note => {
      note.tags.forEach(tag => {
        counts[tag] = (counts[tag] || 0) + 1;
      });
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [notes]);

  const filteredNotes = useMemo(() => {
    return notes.filter(note => {
      const matchesSearch = 
        note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.body.toLowerCase().includes(searchQuery.toLowerCase()) ||
        note.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesTag = !selectedTag || note.tags.includes(selectedTag);
      
      return matchesSearch && matchesTag;
    }).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [notes, searchQuery, selectedTag]);

  // Actions
  const handleAddNote = () => {
    if (!titleInput.trim() && !bodyInput.trim()) {
      setIsModalOpen(false);
      return;
    }

    const newNote: Note = {
      id: Date.now(),
      title: titleInput || "제목 없음",
      body: bodyInput,
      tags: tagsInput.split(',').map(t => t.trim()).filter(t => t !== ""),
      updatedAt: new Date().toISOString(),
    };

    setNotes(prev => [newNote, ...prev]);
    setIsModalOpen(false);
    resetForm();
  };

  const handleDeleteNote = (id: number) => {
    if (confirm("이 메모를 삭제할까요?")) {
      setNotes(prev => prev.filter(n => n.id !== id));
    }
  };

  const resetForm = () => {
    setTitleInput("");
    setBodyInput("");
    setTagsInput("");
  };

  if (!isLoaded) return null;

  return (
    <div className="min-h-screen bg-[#fcfaf7] text-[#2d2d2d] font-sans selection:bg-[#5a5a40]/10">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-white/50 backdrop-blur-md border-b border-stone-200/60 h-20">
        <div className="max-w-7xl mx-auto px-6 sm:px-8 h-full flex items-center justify-between gap-4">
          <div 
            className="flex items-center gap-3 cursor-pointer" 
            onClick={() => { setSelectedTag(null); setSearchQuery(""); }}
          >
            <div className="w-10 h-10 bg-[#5a5a40] rounded-xl flex items-center justify-center text-white shadow-lg shadow-[#5a5a40]/20">
              <StickyNote size={24} />
            </div>
            <h1 className="text-2xl font-serif font-bold tracking-tight text-[#3d3d2e] hidden sm:block">MyMemo</h1>
          </div>

          <div className="flex-1 max-w-md mx-4 sm:mx-12 relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
            <input 
              type="text" 
              placeholder="메모 제목, 본문, 태그 검색..."
              className="w-full pl-12 pr-4 py-2.5 bg-stone-100/80 border-none rounded-full focus:ring-2 focus:ring-[#5a5a40]/20 transition-all outline-none text-sm placeholder-stone-400"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 bg-[#5a5a40] text-stone-50 px-6 py-2.5 rounded-full font-medium shadow-lg shadow-[#5a5a40]/20 hover:bg-[#4a4a35] transition-all active:scale-95 whitespace-nowrap"
          >
            <Plus size={20} strokeWidth={2.5} />
            <span className="hidden sm:inline">새 메모</span>
          </button>
        </div>
      </header>

      <div className="max-w-7xl mx-auto flex min-h-[calc(100vh-5rem)]">
        {/* Sidebar */}
        <aside className="w-64 hidden lg:flex flex-col gap-8 p-6 sticky top-20 h-[calc(100vh-5rem)] overflow-y-auto border-r border-stone-200/60 bg-[#f5f1ea]/50">
          <div className="space-y-6">
            <section>
              <h2 className="text-[11px] uppercase tracking-widest text-stone-400 font-bold mb-4 ml-2">카테고리</h2>
              <ul className="space-y-1">
                <li>
                  <button 
                    onClick={() => setSelectedTag(null)}
                    className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all ${selectedTag === null ? 'bg-white text-[#5a5a40] font-semibold shadow-sm' : 'text-stone-500 hover:bg-stone-200/40'}`}
                  >
                    <div className="flex items-center gap-3">
                      <Hash size={18} />
                      <span>전체 메모</span>
                    </div>
                    <span className="text-xs bg-stone-100 px-2 py-0.5 rounded-md text-stone-500">{notes.length}</span>
                  </button>
                </li>
              </ul>
            </section>

            <section>
              <h2 className="text-[11px] uppercase tracking-widest text-stone-400 font-bold mb-4 ml-2">인기 태그</h2>
              <ul className="space-y-1">
                {tagsWithCount.map(([tag, count]) => (
                  <li key={tag}>
                    <button 
                      onClick={() => setSelectedTag(tag)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl transition-all group ${selectedTag === tag ? 'bg-white text-[#5a5a40] font-semibold shadow-sm' : 'text-stone-500 hover:bg-stone-200/40'}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-2 h-2 rounded-full ${selectedTag === tag ? 'bg-[#5a5a40]' : 'bg-stone-300 group-hover:bg-stone-400'}`} />
                        <span className="truncate">{tag}</span>
                      </div>
                      <span className="text-[11px] opacity-0 group-hover:opacity-100 transition-opacity text-stone-400">{count}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div className="mt-auto pt-6">
            <div className="p-4 rounded-2xl bg-white/60 border border-white border-b-stone-200/50 shadow-sm">
              <p className="text-xs text-stone-400 leading-relaxed">
                로컬에 안전하게 저장됩니다.<br />
                데이터 키: {STORAGE_KEY}
              </p>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-8 sm:p-10 bg-natural-grid overflow-hidden">
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-2 text-stone-400 text-xs font-medium tracking-wide">
              <span className="uppercase">{selectedTag ? `#${selectedTag}` : "전체 메모"}</span>
              <ChevronRight size={14} className="opacity-50" />
              <span className="font-bold text-stone-600 uppercase">{filteredNotes.length} 리스트</span>
            </div>
          </div>

          {filteredNotes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-slate-400 opacity-60">
              <StickyNote size={64} strokeWidth={1} className="mb-4" />
              <p>표시할 메모가 없습니다.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 auto-rows-max">
              <AnimatePresence mode="popLayout">
                {filteredNotes.map((note) => (
                  <motion.div
                    key={note.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="group relative bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-xl hover:border-blue-200 transition-all cursor-default"
                  >
                    <button 
                      onClick={() => handleDeleteNote(note.id)}
                      className="absolute top-4 right-4 p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-full opacity-0 group-hover:opacity-100 transition-all"
                      title="메모 삭제"
                    >
                      <Trash2 size={18} />
                    </button>

                    <h3 className="font-bold text-lg mb-2 pr-8 truncate group-hover:text-blue-600 transition-colors">
                      {note.title}
                    </h3>
                    
                    <p className="text-slate-600 text-sm leading-relaxed line-clamp-4 mb-4 whitespace-pre-wrap">
                      {note.body}
                    </p>

                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {note.tags.map(tag => (
                        <span 
                          key={tag} 
                          className="text-[10px] uppercase tracking-wider font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded cursor-pointer hover:bg-blue-100 hover:text-blue-600 transition-colors"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTag(tag);
                          }}
                        >
                          {tag}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-medium">
                      <Clock size={12} />
                      <span>{new Date(note.updatedAt).toLocaleDateString('ko-KR', { 
                        year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' 
                      })}</span>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </main>
      </div>

      {/* Modal Overlay */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-[500px] bg-white rounded-[40px] shadow-2xl overflow-hidden p-8"
            >
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-2xl font-serif font-bold text-[#3d3d2e]">새 메모 작성</h2>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 text-stone-400 hover:text-stone-600 rounded-full hover:bg-stone-50 transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="space-y-6">
                <div className="space-y-2">
                  <label className="text-[11px] uppercase tracking-widest text-stone-400 font-bold ml-1">제목</label>
                  <input 
                    type="text" 
                    placeholder="제목을 입력하세요"
                    className="w-full text-lg border-b border-stone-200 py-2 focus:border-[#5a5a40] focus:ring-0 transition-colors placeholder-stone-300 outline-none"
                    value={titleInput}
                    onChange={(e) => setTitleInput(e.target.value)}
                    autoFocus
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] uppercase tracking-widest text-stone-400 font-bold ml-1">본문</label>
                  <textarea 
                    placeholder="여기에 내용을 작성하세요..."
                    rows={4}
                    className="w-full text-sm border-b border-stone-200 py-2 focus:border-[#5a5a40] focus:ring-0 transition-colors placeholder-stone-300 resize-none outline-none"
                    value={bodyInput}
                    onChange={(e) => setBodyInput(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[11px] uppercase tracking-widest text-stone-400 font-bold ml-1">태그</label>
                  <div className="relative">
                    <TagIcon className="absolute left-0 top-1/2 -translate-y-1/2 text-stone-300" size={14} />
                    <input 
                      type="text" 
                      placeholder="쉼표(,)로 구분하여 입력 (예: 일상, 업무)"
                      className="w-full text-sm pl-6 border-b border-stone-200 py-2 focus:border-[#5a5a40] focus:ring-0 transition-colors placeholder-stone-300 outline-none"
                      value={tagsInput}
                      onChange={(e) => setTagsInput(e.target.value)}
                    />
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button 
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 py-3 border border-stone-200 text-stone-500 rounded-full font-medium hover:bg-stone-50 transition-all"
                  >
                    취소
                  </button>
                  <button 
                    onClick={handleAddNote}
                    className="flex-1 py-3 bg-[#5a5a40] text-white rounded-full font-medium shadow-lg shadow-[#5a5a40]/20 hover:bg-[#4a4a35] transition-all active:scale-95"
                  >
                    메모 저장하기
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

