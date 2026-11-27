import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Link2,
  Undo2,
  Redo2,
  Minus,
} from "lucide-react";

const isWebUrl = (value) => /^https?:\/\/[^\s]+$/i.test(value);

/* Rich text editor for articles and long sections. Output is sanitised by the API. */
export default function RichEditor({ value, onChange, label, minHeight = "16rem" }) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: {
          openOnClick: false,
          autolink: true,
          protocols: ["http", "https", "mailto"],
          isAllowedUri: (url) => isWebUrl(url) || url.startsWith("mailto:"),
        },
      }),
    ],
    content: value || "",
    editorProps: {
      attributes: {
        class: "prose prose-sm max-w-none px-4 py-3 focus:outline-none",
        "aria-label": label,
        role: "textbox",
        "aria-multiline": "true",
        style: `min-height:${minHeight}`,
      },
    },
    onUpdate: ({ editor: e }) => onChange(e.isEmpty ? "" : e.getHTML()),
    immediatelyRender: false,
  });

  if (!editor)
    return <div className="rounded-md border border-line-strong bg-surface" style={{ minHeight }} />;

  const addLink = () => {
    const url = window.prompt("Link address (https://…)", editor.getAttributes("link").href || "https://");
    if (url === null) return;
    if (!url) editor.chain().focus().unsetLink().run();
    else if (isWebUrl(url)) editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
    else window.alert("Please enter a full address starting with https://");
  };

  const tools = [
    [Bold, "Bold", () => editor.chain().focus().toggleBold().run(), editor.isActive("bold")],
    [Italic, "Italic", () => editor.chain().focus().toggleItalic().run(), editor.isActive("italic")],
    [
      Heading2,
      "Heading",
      () => editor.chain().focus().toggleHeading({ level: 2 }).run(),
      editor.isActive("heading", { level: 2 }),
    ],
    [
      Heading3,
      "Subheading",
      () => editor.chain().focus().toggleHeading({ level: 3 }).run(),
      editor.isActive("heading", { level: 3 }),
    ],
    [
      List,
      "Bulleted list",
      () => editor.chain().focus().toggleBulletList().run(),
      editor.isActive("bulletList"),
    ],
    [
      ListOrdered,
      "Numbered list",
      () => editor.chain().focus().toggleOrderedList().run(),
      editor.isActive("orderedList"),
    ],
    [
      Quote,
      "Quotation",
      () => editor.chain().focus().toggleBlockquote().run(),
      editor.isActive("blockquote"),
    ],
    [Minus, "Divider", () => editor.chain().focus().setHorizontalRule().run(), false],
    [Link2, "Link", addLink, editor.isActive("link")],
    [Undo2, "Undo", () => editor.chain().focus().undo().run(), false],
    [Redo2, "Redo", () => editor.chain().focus().redo().run(), false],
  ];

  return (
    <div className="overflow-hidden rounded-md border border-line-strong bg-surface focus-within:border-navy">
      <div
        role="toolbar"
        aria-label={`${label} formatting`}
        className="flex flex-wrap gap-0.5 border-b border-line bg-paper p-1"
      >
        {tools.map(([Icon, name, run, active]) => (
          <button
            key={name}
            type="button"
            onClick={run}
            aria-label={name}
            aria-pressed={active}
            title={name}
            className={`flex size-10 items-center justify-center rounded-md ${active ? "bg-navy-soft text-navy" : "text-slate hover:bg-sunk"}`}
          >
            <Icon size={17} aria-hidden="true" />
          </button>
        ))}
      </div>
      <EditorContent editor={editor} />
    </div>
  );
}
