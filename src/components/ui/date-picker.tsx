"use client"

import * as React from "react"
import { format } from "date-fns"
import { Calendar as CalendarIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

type DatePickerProps = {
  valueISO?: string
  onChangeISO?: (iso: string) => void
  placeholder?: string
  className?: string
  disabled?: boolean
}

function safeISO(date: Date): string {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function DatePicker({
  valueISO,
  onChangeISO,
  placeholder = "Pick a date",
  className,
  disabled,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)
  const selectedDate = React.useMemo(() => {
    if (!valueISO) return undefined
    const parts = valueISO.split("-")
    if (parts.length !== 3) return undefined
    const [y, m, d] = parts.map((p) => Number(p))
    if (!y || !m || !d) return undefined
    return new Date(y, m - 1, d)
  }, [valueISO])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-medium h-12 sm:h-14 rounded-lg sm:rounded-xl border border-border bg-input text-sm sm:text-base shadow-subtle hover:border-primary/50 hover:shadow-subtle-lg transition-all duration-300",
            !selectedDate && "text-muted-foreground",
            className
          )}
          disabled={disabled}
        >
          <CalendarIcon className="mr-3 h-5 w-5 text-muted-foreground" />
          {selectedDate ? format(selectedDate, "PPP") : placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0 card-clean shadow-subtle-xl border border-border" align="start">
        <Calendar
          mode="single"
          selected={selectedDate}
          onSelect={(date) => {
            if (!date) return
            onChangeISO?.(safeISO(date))
            setOpen(false)
          }}
          captionLayout="dropdown"
          initialFocus
        />
      </PopoverContent>
    </Popover>
  )
}

export default DatePicker
