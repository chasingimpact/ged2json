"use client"

import * as React from "react"
import { useDropzone } from "react-dropzone"
import { Upload, File, X } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface UploadZoneProps {
  onFileSelect: (file: File) => void
  acceptedFileTypes?: string[]
  maxSize?: number
  disabled?: boolean
}

export function UploadZone({
  onFileSelect,
  acceptedFileTypes = [".ged", ".json"],
  maxSize = 10 * 1024 * 1024, // 10MB
  disabled = false,
}: UploadZoneProps) {
  const [file, setFile] = React.useState<File | null>(null)

  const onDrop = React.useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        const selectedFile = acceptedFiles[0]
        setFile(selectedFile)
        onFileSelect(selectedFile)
      }
    },
    [onFileSelect]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "text/plain": [".ged"],
      "application/json": [".json"],
    },
    maxSize,
    maxFiles: 1,
    disabled,
  })

  const handleRemove = () => {
    setFile(null)
  }

  return (
    <div className="w-full">
      {!file ? (
        <Card
          {...getRootProps()}
          className={cn(
            "relative cursor-pointer border-2 border-dashed transition-all duration-300",
            "hover:border-primary/50 hover:bg-accent/5",
            isDragActive && "border-primary bg-accent/10",
            disabled && "cursor-not-allowed opacity-50",
            "backdrop-blur-sm bg-card/50"
          )}
        >
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <div className="mb-4 rounded-full bg-primary/10 p-4">
              <Upload className="h-8 w-8 text-primary" />
            </div>
            <h3 className="mb-2 text-lg font-semibold">
              {isDragActive ? "Drop your file here" : "Drag & drop your file"}
            </h3>
            <p className="mb-4 text-sm text-muted-foreground">
              or click to browse
            </p>
            <p className="text-xs text-muted-foreground">
              Supports .ged and .json files (max 10MB)
            </p>
            <input {...getInputProps()} />
          </div>
        </Card>
      ) : (
        <Card className="backdrop-blur-sm bg-card/50">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <div className="rounded-lg bg-primary/10 p-2">
                <File className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">{file.name}</p>
                <p className="text-xs text-muted-foreground">
                  {(file.size / 1024).toFixed(2)} KB
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleRemove}
              className="h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </Card>
      )}
    </div>
  )
}

