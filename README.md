# DeepSeek-Coder Code Extractor

A simple TypeScript app that uses DeepSeek-Coder via Ollama to generate code snippets and extract them to files.

## Prerequisites

- macOS with Apple Silicon (M1/M2/M3)
- Node.js 20+
- pnpm

## Installing Ollama

```bash
brew install ollama
```

## Pulling the Model

For Apple Silicon Macs with 16GB RAM, DeepSeek-Coder 6.7B is recommended:

```bash
ollama pull deepseek-coder:6.7b
```

This downloads a ~4GB quantized model optimized for your hardware.

### Alternative Models

| Model | RAM Required | Use Case |
|-------|--------------|----------|
| `deepseek-coder:1.3b` | ~2GB | Faster, less accurate |
| `deepseek-coder:6.7b` | ~5GB | Best balance for 16GB RAM |
| `deepseek-coder:33b` | ~20GB | Needs 32GB+ RAM |

## Running Ollama

### Start the Server

```bash
ollama serve
```

Keep this terminal open, or run as a background service:

```bash
brew services start ollama
```

### Chat Mode

To interact with the model directly:

```bash
ollama run deepseek-coder:6.7b
```

Type your coding questions and get responses. Type `/bye` to exit.

## Using This App

### Install Dependencies

```bash
pnpm install
```

### Run the Code Extractor

```bash
pnpm start
```

This will:

1. Check if the Ollama server is running
2. Request a FizzBuzz implementation from DeepSeek-Coder
3. Parse the response and extract the code block
4. Save the extracted code to `snippets/fizzbuzz.js`

### Output

Extracted code snippets are saved to the `snippets/` directory.

## How It Works

The app sends a prompt to the Ollama API, receives a response containing code, extracts the code block (detecting markdown fences or inferring code lines), and saves it to a file. This demonstrates how to programmatically use local LLMs for code generation tasks.
# deepseek-coder-cli-tool
