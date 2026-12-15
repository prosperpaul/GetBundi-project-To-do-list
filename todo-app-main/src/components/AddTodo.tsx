import { useState, type FormEvent, type Ref } from 'react'
import { ArrowIcon } from './icons'

interface Props {
  inputRef: Ref<HTMLInputElement>
  onAdd: (text: string, dueDate: string | null) => void
}

export function AddTodo({ inputRef, onAdd }: Props) {
  const [text, setText] = useState('')
  const [due, setDue] = useState('')

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!text.trim()) return
    onAdd(text, due || null)
    setText('')
    setDue('')
  }

  return (
    <form
      onSubmit={submit}
      className="flex flex-col border-2 border-ink transition-shadow duration-300 ease-soft focus-within:shadow-[6px_6px_0_var(--ink)] sm:flex-row"
    >
      <label htmlFor="new-todo" className="sr-only">
        New task
      </label>
      <input
        id="new-todo"
        ref={inputRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="What needs doing?"
        autoComplete="off"
        maxLength={300}
        className="min-w-0 flex-1 bg-transparent px-5 py-4 text-lg outline-none placeholder:text-ink-2 focus-visible:outline-none sm:text-xl"
      />
      <div className="flex border-t-2 border-ink sm:border-t-0 sm:border-l-2">
        <label className="flex items-center gap-2 px-4 text-sm text-ink-2">
          <span className="font-medium">Due</span>
          <input
            type="date"
            value={due}
            onChange={(e) => setDue(e.target.value)}
            className="bg-transparent text-ink outline-none focus-visible:outline-2"
            aria-label="Due date (optional)"
          />
        </label>
        <button
          type="submit"
          disabled={!text.trim()}
          className="group ml-auto inline-flex items-center gap-2 bg-ink px-6 py-4 font-semibold text-paper transition-opacity disabled:cursor-not-allowed disabled:opacity-40"
        >
          Add
          <ArrowIcon className="size-4 transition-transform duration-300 ease-soft group-enabled:group-hover:translate-x-0.5 group-enabled:group-hover:-translate-y-0.5" />
        </button>
      </div>
    </form>
  )
}
