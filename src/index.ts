import { writeFile, mkdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { join } from 'node:path'

const OLLAMA_URL = 'http://localhost:11434'
const MODEL = 'deepseek-coder:6.7b'
const SNIPPETS_DIR = join(import.meta.dirname, '..', 'snippets')

type OllamaResponse = {
  model: string
  response: string
  done: boolean
}

async function isOllamaRunning(): Promise<boolean> {
  try {
    const response = await fetch(`${OLLAMA_URL}/api/tags`)
    return response.ok
  } catch {
    return false
  }
}

async function generateCode(prompt: string): Promise<string> {
  const response = await fetch(`${OLLAMA_URL}/api/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: MODEL,
      prompt,
      stream: false,
    }),
  })

  if (!response.ok) {
    throw new Error(`Ollama API error: ${response.status} ${response.statusText}`)
  }

  const data = (await response.json()) as OllamaResponse
  return data.response
}

function extractCodeBlock(text: string): string | null {
  const codeBlockRegex = /```(?:javascript|js)?\n([\s\S]*?)```/
  const match = text.match(codeBlockRegex)

  if (match) {
    return match[1].trim()
  }

  const lines = text.split('\n')
  const codeLines = lines.filter(
    (line) =>
      line.includes('function') ||
      line.includes('const ') ||
      line.includes('let ') ||
      line.includes('for ') ||
      line.includes('if ') ||
      line.includes('console.') ||
      line.includes('return ') ||
      line.trim().startsWith('}') ||
      line.trim().startsWith('{'),
  )

  return codeLines.length > 0 ? codeLines.join('\n') : null
}

async function saveSnippet(code: string, filename: string): Promise<string> {
  if (!existsSync(SNIPPETS_DIR)) {
    await mkdir(SNIPPETS_DIR, { recursive: true })
  }

  const filepath = join(SNIPPETS_DIR, filename)
  await writeFile(filepath, code, 'utf-8')
  return filepath
}

async function main() {
  console.log('Checking if Ollama server is running...')

  const running = await isOllamaRunning()
  if (!running) {
    console.error('Ollama server is not running.')
    console.error('Start it with: ollama serve')
    process.exit(1)
  }

  console.log('Ollama server is running.')
  console.log(`Using model: ${MODEL}`)
  console.log('')
  console.log('Requesting FizzBuzz implementation...')

  const prompt =
    'Write a JavaScript function called fizzbuzz that takes a number n and prints numbers from 1 to n. For multiples of 3 print "Fizz", for multiples of 5 print "Buzz", for multiples of both print "FizzBuzz". Only respond with the code, no explanations.'

  try {
    const response = await generateCode(prompt)
    console.log('')
    console.log('Response from DeepSeek-Coder:')
    console.log('---')
    console.log(response)
    console.log('---')

    const code = extractCodeBlock(response)
    if (code) {
      const filepath = await saveSnippet(code, 'fizzbuzz.js')
      console.log('')
      console.log(`Code extracted and saved to: ${filepath}`)
    } else {
      console.log('')
      console.log('Could not extract code block from response.')
      const filepath = await saveSnippet(response, 'fizzbuzz-raw.txt')
      console.log(`Raw response saved to: ${filepath}`)
    }
  } catch (error) {
    console.error('Error generating code:', error)
    process.exit(1)
  }
}

main()
