import { useState, useMemo, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Download, 
  Trash2, 
  BookOpen, 
  Info, 
  Table as TableIcon, 
  Lightbulb, 
  List as ListIcon,
  ChevronRight,
  Menu,
  Edit2,
  Save,
  PlusCircle,
  MinusCircle,
  ChevronDown,
  ChevronUp,
  GripVertical,
  X
} from 'lucide-react';
import { motion, AnimatePresence, Reorder } from 'motion/react';
import ReactMarkdown from 'react-markdown';
import confetti from 'canvas-confetti';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogDescription,
  DialogFooter
} from '@/components/ui/dialog';
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';

import { Chapter, ChapterElement, ElementType, Book } from './types';
import { cn } from '@/lib/utils';

export default function App() {
  const [book, setBook] = useState<Book>({ title: "My Grammar Book", chapters: [] });
  const [searchQuery, setSearchQuery] = useState("");
  const [activeChapterId, setActiveChapterId] = useState<string | null>(null);
  const [editingElement, setEditingElement] = useState<{ chapterId: string, element: ChapterElement } | null>(null);
  const [isElementEditorOpen, setIsElementEditorOpen] = useState(false);

  // Load from local storage
  useEffect(() => {
    const saved = localStorage.getItem('linguist-book-chapters');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Data migration for old versions to prevent controlled/uncontrolled warnings
        if (parsed.chapters && Array.isArray(parsed.chapters)) {
          parsed.chapters = parsed.chapters.map((c: any) => ({
            ...c,
            language: c.language || 'korean',
            elements: (c.elements || []).map((e: any) => ({
              ...e,
              content: e.content === undefined ? '' : e.content
            }))
          }));
        }
        setBook(parsed);
      } catch (e) {
        console.error("Failed to load book", e);
      }
    }
  }, []);

  // Save to local storage
  useEffect(() => {
    localStorage.setItem('linguist-book-chapters', JSON.stringify(book));
  }, [book]);

  const filteredChapters = useMemo(() => {
    if (!searchQuery) return book.chapters;
    const q = searchQuery.toLowerCase();
    return book.chapters.filter(c => 
      c.title.toLowerCase().includes(q) || 
      c.elements.some(e => 
        e.title.toLowerCase().includes(q) || 
        (typeof e.content === 'string' && e.content.toLowerCase().includes(q))
      )
    );
  }, [book.chapters, searchQuery]);

  const addChapter = () => {
    const newChapter: Chapter = {
      id: Math.random().toString(36).substr(2, 9),
      title: "New Chapter",
      language: 'korean',
      elements: []
    };
    setBook(prev => ({ ...prev, chapters: [...prev.chapters, newChapter] }));
    setActiveChapterId(newChapter.id);
    confetti({ particleCount: 30, spread: 50 });
  };

  const removeChapter = (id: string) => {
    setBook(prev => ({ ...prev, chapters: prev.chapters.filter(c => c.id !== id) }));
    if (activeChapterId === id) setActiveChapterId(null);
  };

  const updateChapterTitle = (id: string, title: string) => {
    setBook(prev => ({
      ...prev,
      chapters: prev.chapters.map(c => c.id === id ? { ...c, title } : c)
    }));
  };

  const addElement = (chapterId: string, type: ElementType) => {
    const newElement: ChapterElement = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      title: "New " + type.charAt(0).toUpperCase() + type.slice(1),
      content: type === 'table' ? [{ col1: '', col2: '' }] : type === 'list' ? [''] : '',
    };
    setBook(prev => ({
      ...prev,
      chapters: prev.chapters.map(c => 
        c.id === chapterId ? { ...c, elements: [...c.elements, newElement] } : c
      )
    }));
    setEditingElement({ chapterId, element: newElement });
    setIsElementEditorOpen(true);
  };

  const saveElement = () => {
    if (!editingElement) return;
    setBook(prev => ({
      ...prev,
      chapters: prev.chapters.map(c => 
        c.id === editingElement.chapterId 
          ? { 
              ...c, 
              elements: c.elements.map(e => e.id === editingElement.element.id ? editingElement.element : e) 
            } 
          : c
      )
    }));
    setIsElementEditorOpen(false);
    setEditingElement(null);
  };

  const removeElement = (chapterId: string, elementId: string) => {
    setBook(prev => ({
      ...prev,
      chapters: prev.chapters.map(c => 
        c.id === chapterId ? { ...c, elements: c.elements.filter(e => e.id !== elementId) } : c
      )
    }));
  };

  const exportToHTML = () => {
    const htmlContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8">
        <title>${book.title}</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <style>
          @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');
          body { font-family: 'Inter', sans-serif; background: #f9fafb; color: #1f2937; }
          .chapter { background: white; border-radius: 12px; padding: 3rem; margin-bottom: 3rem; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.1); }
          .element { margin-bottom: 2rem; }
          table { width: 100%; border-collapse: collapse; margin: 1.5rem 0; }
          th, td { border: 1px solid #e5e7eb; padding: 1rem; text-align: left; }
          th { background: #f9fafb; font-weight: 600; color: #4b5563; }
          .box { background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 8px; padding: 1.5rem; }
        </style>
      </head>
      <body class="p-8 max-w-5xl mx-auto">
        <h1 class="text-5xl font-extrabold mb-12 text-center text-indigo-900">${book.title}</h1>
        
        <div class="mb-16 p-8 bg-white rounded-xl shadow-sm border border-zinc-100">
          <h2 class="text-3xl font-bold mb-6 text-zinc-800">Index</h2>
          <ul class="space-y-3">
            ${book.chapters.map((c, i) => `
              <li>
                <a href="#chapter-${c.id}" class="text-indigo-600 hover:underline font-medium text-lg">${i + 1}. ${c.title}</a>
                <ul class="ml-6 mt-2 space-y-1 text-zinc-500 text-sm">
                  ${c.elements.map(e => `<li>${e.title}</li>`).join('')}
                </ul>
              </li>
            `).join('')}
          </ul>
        </div>

        ${book.chapters.map(c => `
          <div id="chapter-${c.id}" class="chapter">
            <div class="flex items-center gap-4 mb-8 border-b pb-4">
              <span class="text-indigo-600 font-bold text-2xl">Chapter ${book.chapters.indexOf(c) + 1}</span>
              <h2 class="text-4xl font-bold text-zinc-900">${c.title}</h2>
              <span class="ml-auto px-3 py-1 bg-zinc-100 rounded-full text-xs uppercase tracking-widest text-zinc-500">${c.language}</span>
            </div>
            
            <div class="space-y-12">
              ${c.elements.map(e => `
                <div class="element">
                  <h3 class="text-2xl font-semibold mb-4 text-zinc-800">${e.title}</h3>
                  <div class="prose max-w-none">
                    ${e.type === 'explanation' ? `<div>${e.content}</div>` : ''}
                    ${e.type === 'box' ? `<div class="box">${e.content}</div>` : ''}
                    ${e.type === 'table' ? `
                      <table>
                        <thead>
                          <tr>${Object.keys(e.content[0] || {}).map(k => `<th>${k}</th>`).join('')}</tr>
                        </thead>
                        <tbody>
                          ${e.content.map((row: any) => `
                            <tr>${Object.values(row).map(v => `<td>${v}</td>`).join('')}</tr>
                          `).join('')}
                        </tbody>
                      </table>
                    ` : ''}
                    ${e.type === 'list' ? `
                      <ul class="list-disc pl-6 space-y-2">
                        ${e.content.map((item: string) => `<li>${item}</li>`).join('')}
                      </ul>
                    ` : ''}
                  </div>
                </div>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </body>
      </html>
    `;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${book.title.replace(/\s+/g, '_')}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Element Editor Helpers
  const updateTable = (rowIndex: number, colKey: string, value: string) => {
    if (!editingElement || editingElement.element.type !== 'table') return;
    const newContent = [...editingElement.element.content];
    newContent[rowIndex] = { ...newContent[rowIndex], [colKey]: value };
    setEditingElement({ ...editingElement, element: { ...editingElement.element, content: newContent } });
  };

  const addTableRow = () => {
    if (!editingElement || editingElement.element.type !== 'table') return;
    const firstRow = editingElement.element.content[0] || { col1: '', col2: '' };
    const newRow = Object.keys(firstRow).reduce((acc, key) => ({ ...acc, [key]: '' }), {});
    setEditingElement({ ...editingElement, element: { ...editingElement.element, content: [...editingElement.element.content, newRow] } });
  };

  const addTableCol = () => {
    if (!editingElement || editingElement.element.type !== 'table') return;
    const newColKey = `col${Object.keys(editingElement.element.content[0] || {}).length + 1}`;
    const newContent = editingElement.element.content.map((row: any) => ({ ...row, [newColKey]: '' }));
    setEditingElement({ ...editingElement, element: { ...editingElement.element, content: newContent } });
  };

  const updateList = (index: number, value: string) => {
    if (!editingElement || editingElement.element.type !== 'list') return;
    const newContent = [...editingElement.element.content];
    newContent[index] = value;
    setEditingElement({ ...editingElement, element: { ...editingElement.element, content: newContent } });
  };

  const addListItem = () => {
    if (!editingElement || editingElement.element.type !== 'list') return;
    setEditingElement({ ...editingElement, element: { ...editingElement.element, content: [...editingElement.element.content, ''] } });
  };

  const removeListItem = (index: number) => {
    if (!editingElement || editingElement.element.type !== 'list') return;
    const newContent = editingElement.element.content.filter((_: any, i: number) => i !== index);
    setEditingElement({ ...editingElement, element: { ...editingElement.element, content: newContent } });
  };

  return (
    <div className="flex h-screen bg-zinc-100 overflow-hidden font-sans text-zinc-900">
      {/* Sidebar */}
      <aside className="hidden md:flex flex-col w-72 border-r bg-white shrink-0">
        <div className="p-6 border-b">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <BookOpen size={22} />
            </div>
            <h1 className="font-bold text-xl tracking-tight text-zinc-800">LinguistBook</h1>
          </div>
          
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
            <Input 
              placeholder="Search chapters..." 
              className="pl-9 h-9 bg-zinc-50 border-zinc-200 text-sm focus:ring-indigo-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <ScrollArea className="flex-1">
          <div className="p-4 space-y-1">
            <div className="flex items-center justify-between px-2 mb-3">
              <h2 className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.15em]">Chapters</h2>
              <Button variant="ghost" size="icon" className="h-6 w-6 text-zinc-400 hover:text-indigo-600" onClick={addChapter}>
                <Plus size={14} />
              </Button>
            </div>
            
            {book.chapters.length === 0 ? (
              <p className="text-xs text-zinc-400 px-2 italic">No chapters yet...</p>
            ) : (
              book.chapters.map((chapter, i) => (
                <button
                  key={chapter.id}
                  onClick={() => setActiveChapterId(chapter.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 text-sm rounded-lg transition-all text-left group",
                    activeChapterId === chapter.id 
                      ? "bg-indigo-50 text-indigo-700 font-semibold shadow-sm" 
                      : "text-zinc-600 hover:bg-zinc-50"
                  )}
                >
                  <span className={cn(
                    "font-mono text-[10px] w-5 h-5 flex items-center justify-center rounded border",
                    activeChapterId === chapter.id ? "border-indigo-200 bg-white" : "border-zinc-200 text-zinc-400"
                  )}>
                    {i + 1}
                  </span>
                  <span className="truncate flex-1">{chapter.title}</span>
                  <ChevronRight size={14} className={cn(
                    "transition-transform",
                    activeChapterId === chapter.id ? "rotate-90 opacity-100" : "opacity-0 group-hover:opacity-100"
                  )} />
                </button>
              ))
            )}
          </div>
        </ScrollArea>

        <div className="p-4 border-t bg-zinc-50/50">
          <Button 
            className="w-full justify-start gap-2 h-10 text-sm font-medium" 
            variant="outline"
            onClick={exportToHTML}
            disabled={book.chapters.length === 0}
          >
            <Download size={16} />
            Export Book
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 bg-zinc-50">
        <header className="h-16 border-b bg-white flex items-center justify-between px-6 shrink-0 z-10">
          <div className="flex items-center gap-4 flex-1">
            <Sheet>
              <SheetTrigger render={<Button variant="ghost" size="icon" className="md:hidden" />}>
                <Menu size={20} />
              </SheetTrigger>
              <SheetContent side="left" className="w-72 p-0">
                <SheetHeader className="p-6 border-b">
                  <SheetTitle className="flex items-center gap-2">
                    <BookOpen className="text-indigo-600" />
                    LinguistBook
                  </SheetTitle>
                </SheetHeader>
                <div className="p-4">
                  <Input 
                    placeholder="Search..." 
                    className="mb-4"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <div className="space-y-1">
                    {book.chapters.map((chapter, i) => (
                      <button
                        key={chapter.id}
                        onClick={() => setActiveChapterId(chapter.id)}
                        className="w-full flex items-center gap-3 px-3 py-2 text-sm text-zinc-600 hover:bg-zinc-100 rounded-lg text-left"
                      >
                        <span className="text-zinc-300 font-mono text-xs">{i + 1}</span>
                        <span className="truncate">{chapter.title}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
            
            <div className="flex items-center gap-2 group">
              <Input 
                value={book.title} 
                onChange={(e) => setBook(prev => ({ ...prev, title: e.target.value }))}
                className="border-none bg-transparent font-bold text-lg focus-visible:ring-0 p-0 h-auto w-auto min-w-[150px] text-zinc-800"
              />
              <Edit2 size={14} className="text-zinc-300 opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button 
              onClick={addChapter}
              className="h-9 gap-2 bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-100"
            >
              <Plus size={16} />
              New Chapter
            </Button>
          </div>
        </header>

        <ScrollArea className="flex-1">
          <div className="max-w-5xl mx-auto p-8">
            <AnimatePresence mode="wait">
              {activeChapterId ? (
                <motion.div
                  key={activeChapterId}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                  className="space-y-8"
                >
                  {book.chapters.filter(c => c.id === activeChapterId).map(chapter => (
                    <div key={chapter.id} className="space-y-8">
                      {/* Chapter Header */}
                      <div className="bg-white rounded-2xl p-8 border border-zinc-200 shadow-sm">
                        <div className="flex items-start justify-between mb-6">
                          <div className="space-y-1 flex-1">
                            <div className="flex items-center gap-3">
                              <Badge variant="outline" className="text-[10px] uppercase tracking-widest text-indigo-600 border-indigo-200 bg-indigo-50">
                                Chapter {book.chapters.indexOf(chapter) + 1}
                              </Badge>
                              <Tabs 
                                value={chapter.language} 
                                onValueChange={(v: any) => setBook(prev => ({
                                  ...prev,
                                  chapters: prev.chapters.map(c => c.id === chapter.id ? { ...c, language: v } : c)
                                }))}
                                className="h-7"
                              >
                                <TabsList className="h-7 p-0.5 bg-zinc-100">
                                  <TabsTrigger value="korean" className="text-[10px] h-6 px-3">Korean</TabsTrigger>
                                  <TabsTrigger value="chinese" className="text-[10px] h-6 px-3">Chinese</TabsTrigger>
                                </TabsList>
                              </Tabs>
                            </div>
                            <div className="flex items-center gap-2 group">
                              <Input 
                                value={chapter.title}
                                onChange={(e) => updateChapterTitle(chapter.id, e.target.value)}
                                className="text-4xl font-extrabold border-none bg-transparent p-0 h-auto focus-visible:ring-0 text-zinc-900"
                              />
                              <Edit2 size={20} className="text-zinc-200 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </div>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="text-zinc-300 hover:text-red-500 hover:bg-red-50"
                            onClick={() => removeChapter(chapter.id)}
                          >
                            <Trash2 size={20} />
                          </Button>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Add Element:</span>
                          <div className="flex gap-2">
                            {[
                              { id: 'explanation', icon: Info, label: 'Text' },
                              { id: 'table', icon: TableIcon, label: 'Table' },
                              { id: 'box', icon: Lightbulb, label: 'Note' },
                              { id: 'list', icon: ListIcon, label: 'List' },
                            ].map(t => (
                              <Button 
                                key={t.id}
                                variant="outline" 
                                size="sm" 
                                className="h-8 gap-1.5 text-xs border-zinc-200 hover:border-indigo-500 hover:text-indigo-600"
                                onClick={() => addElement(chapter.id, t.id as ElementType)}
                              >
                                <t.icon size={14} />
                                {t.label}
                              </Button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Elements List */}
                      <div className="space-y-6">
                        {chapter.elements.length === 0 ? (
                          <div className="py-12 border-2 border-dashed border-zinc-200 rounded-2xl flex flex-col items-center justify-center text-zinc-400 bg-white/50">
                            <PlusCircle size={32} className="mb-2 opacity-20" />
                            <p className="text-sm">No elements in this chapter yet.</p>
                          </div>
                        ) : (
                          chapter.elements.map((element, idx) => (
                            <Card key={element.id} className="border-none shadow-sm overflow-hidden group/element">
                              <div className="bg-zinc-50 border-b px-6 py-3 flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <div className="w-6 h-6 rounded bg-white border border-zinc-200 flex items-center justify-center text-[10px] font-mono text-zinc-400">
                                    {idx + 1}
                                  </div>
                                  <span className="text-sm font-semibold text-zinc-700">{element.title}</span>
                                  <Badge variant="outline" className="text-[9px] uppercase tracking-widest h-4 px-1.5 text-zinc-400">
                                    {element.type}
                                  </Badge>
                                </div>
                                <div className="flex items-center gap-1 opacity-0 group-hover/element:opacity-100 transition-opacity">
                                  <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className="h-8 w-8 text-zinc-400 hover:text-indigo-600"
                                    onClick={() => {
                                      setEditingElement({ chapterId: chapter.id, element });
                                      setIsElementEditorOpen(true);
                                    }}
                                  >
                                    <Edit2 size={14} />
                                  </Button>
                                  <Button 
                                    variant="ghost" 
                                    size="icon" 
                                    className="h-8 w-8 text-zinc-400 hover:text-red-500"
                                    onClick={() => removeElement(chapter.id, element.id)}
                                  >
                                    <Trash2 size={14} />
                                  </Button>
                                </div>
                              </div>
                              <CardContent className="p-8">
                                <div className={cn(
                                  "prose prose-zinc max-w-none",
                                  chapter.language === 'korean' ? "korean-text" : "chinese-text"
                                )}>
                                  {element.type === 'explanation' && (
                                    <div className="markdown-body">
                                      <ReactMarkdown>{element.content}</ReactMarkdown>
                                    </div>
                                  )}
                                  
                                  {element.type === 'box' && (
                                    <div className="bg-amber-50/50 border border-amber-100 rounded-xl p-6 relative overflow-hidden">
                                      <div className="absolute top-0 right-0 p-4 text-amber-200/50">
                                        <Lightbulb size={40} />
                                      </div>
                                      <div className="relative z-10 markdown-body">
                                        <ReactMarkdown>{element.content}</ReactMarkdown>
                                      </div>
                                    </div>
                                  )}

                                  {element.type === 'table' && (
                                    <div className="overflow-x-auto rounded-xl border border-zinc-200">
                                      <table className="w-full text-sm text-left">
                                        <thead className="bg-zinc-50 text-zinc-500 font-medium border-b border-zinc-200">
                                          <tr>
                                            {Object.keys(element.content[0] || {}).map((key) => (
                                              <th key={key} className="px-4 py-3 capitalize">{key}</th>
                                            ))}
                                          </tr>
                                        </thead>
                                        <tbody className="divide-y divide-zinc-200">
                                          {element.content.map((row: any, i: number) => (
                                            <tr key={i} className="hover:bg-zinc-50/50 transition-colors">
                                              {Object.values(row).map((val: any, j: number) => (
                                                <td key={j} className="px-4 py-3 text-zinc-700">{val}</td>
                                              ))}
                                            </tr>
                                          ))}
                                        </tbody>
                                      </table>
                                    </div>
                                  )}

                                  {element.type === 'list' && (
                                    <ul className="space-y-3">
                                      {element.content.map((item: string, i: number) => (
                                        <li key={i} className="flex items-start gap-3 p-3 bg-white border border-zinc-100 rounded-lg shadow-sm">
                                          <div className="mt-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0" />
                                          <span className="text-zinc-700">{item}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                              </CardContent>
                            </Card>
                          ))
                        )}
                      </div>
                    </div>
                  ))}
                </motion.div>
              ) : (
                <div className="flex flex-col items-center justify-center py-32 text-center space-y-6">
                  <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center text-zinc-200 shadow-xl shadow-zinc-200/50 border border-zinc-100">
                    <BookOpen size={48} />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold text-zinc-800">Welcome to your Grammar Book</h3>
                    <p className="text-zinc-500 max-w-sm mx-auto">Select a chapter from the sidebar or create a new one to start building your grammar guide.</p>
                  </div>
                  <Button 
                    onClick={addChapter}
                    className="bg-indigo-600 hover:bg-indigo-700 h-11 px-8 rounded-full shadow-lg shadow-indigo-100"
                  >
                    Create Your First Chapter
                  </Button>
                </div>
              )}
            </AnimatePresence>
          </div>
        </ScrollArea>
      </main>

      {/* Element Editor Dialog */}
      <Dialog open={isElementEditorOpen} onOpenChange={setIsElementEditorOpen}>
        <DialogContent className="sm:max-w-[800px] h-[85vh] flex flex-col p-0 overflow-hidden border-none shadow-2xl">
          <DialogHeader className="p-8 border-b bg-white shrink-0">
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="text-2xl font-bold text-zinc-800">Edit Element</DialogTitle>
                <DialogDescription className="text-zinc-500">
                  Refine the content for this part of your chapter.
                </DialogDescription>
              </div>
              <Badge variant="outline" className="bg-indigo-50 text-indigo-600 border-indigo-100 uppercase tracking-widest px-3 py-1">
                {editingElement?.element.type}
              </Badge>
            </div>
          </DialogHeader>
          
          <ScrollArea className="flex-1 p-8 bg-zinc-50/50">
            <div className="space-y-8 max-w-2xl mx-auto">
              <div className="space-y-3">
                <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Element Title</label>
                <Input 
                  value={editingElement?.element.title || ''} 
                  onChange={(e) => setEditingElement(prev => prev ? { ...prev, element: { ...prev.element, title: e.target.value } } : null)}
                  className="text-lg font-semibold bg-white h-12 border-zinc-200 focus:ring-indigo-500"
                  placeholder="e.g. Usage Examples"
                />
              </div>

              <Separator className="bg-zinc-200" />

              {editingElement?.element.type === 'explanation' || editingElement?.element.type === 'box' ? (
                <div className="space-y-3">
                  <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Content (Markdown)</label>
                  <textarea 
                    className="w-full h-[400px] p-6 rounded-2xl border border-zinc-200 font-mono text-sm focus:ring-2 focus:ring-indigo-500 outline-none bg-white shadow-inner resize-none"
                    value={editingElement.element.content}
                    onChange={(e) => setEditingElement({ ...editingElement, element: { ...editingElement.element, content: e.target.value } })}
                    placeholder="Write your content here... Use Markdown for formatting."
                  />
                  <p className="text-[10px] text-zinc-400 italic">Tip: Use # for headers, * for lists, and ** for bold.</p>
                </div>
              ) : editingElement?.element.type === 'table' ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Table Data</label>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" onClick={addTableCol} className="h-8 gap-1.5 text-xs border-zinc-200 hover:border-indigo-500">
                        <PlusCircle size={14} /> Add Column
                      </Button>
                      <Button variant="outline" size="sm" onClick={addTableRow} className="h-8 gap-1.5 text-xs border-zinc-200 hover:border-indigo-500">
                        <PlusCircle size={14} /> Add Row
                      </Button>
                    </div>
                  </div>
                  <div className="overflow-x-auto border border-zinc-200 rounded-2xl bg-white shadow-sm">
                    <table className="w-full text-sm">
                      <thead className="bg-zinc-50 border-b border-zinc-200">
                        <tr>
                          {Object.keys(editingElement.element.content[0] || {}).map((key) => (
                            <th key={key} className="px-4 py-3 text-left font-bold text-zinc-400 uppercase text-[10px] tracking-widest">{key}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-100">
                        {editingElement.element.content.map((row: any, i: number) => (
                          <tr key={i}>
                            {Object.keys(row).map((key) => (
                              <td key={key} className="p-0">
                                <input 
                                  className="w-full px-4 py-3 bg-transparent focus:bg-indigo-50/30 outline-none transition-colors"
                                  value={row[key]}
                                  onChange={(e) => updateTable(i, key, e.target.value)}
                                />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ) : editingElement?.element.type === 'list' ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">List Items</label>
                    <Button variant="outline" size="sm" onClick={addListItem} className="h-8 gap-1.5 text-xs border-zinc-200 hover:border-indigo-500">
                      <PlusCircle size={14} /> Add Item
                    </Button>
                  </div>
                  <div className="space-y-3">
                    {editingElement.element.content.map((item: string, i: number) => (
                      <div key={i} className="flex gap-2 group/item">
                        <div className="w-10 h-10 shrink-0 bg-zinc-100 rounded-lg flex items-center justify-center text-xs font-mono text-zinc-400 border border-zinc-200">
                          {i + 1}
                        </div>
                        <Input 
                          value={item} 
                          onChange={(e) => updateList(i, e.target.value)}
                          placeholder={`Item ${i + 1}`}
                          className="h-10 bg-white border-zinc-200 focus:ring-indigo-500"
                        />
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-10 w-10 text-zinc-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover/item:opacity-100 transition-opacity"
                          onClick={() => removeListItem(i)}
                        >
                          <MinusCircle size={18} />
                        </Button>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </ScrollArea>

          <div className="p-8 border-t bg-white flex justify-end gap-3 shrink-0">
            <Button variant="ghost" onClick={() => setIsElementEditorOpen(false)} className="h-11 px-6">Cancel</Button>
            <Button onClick={saveElement} className="bg-indigo-600 hover:bg-indigo-700 h-11 px-8 shadow-lg shadow-indigo-100 gap-2">
              <Save size={18} />
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
