# Build Project

This workflow verifies the environment and builds the Next.js target application.

// turbo-all

## 1. Environment Check
Check that nvm and node 24 are ready.
```bash
export NVM_DIR="$HOME/.nvm" && \. "$NVM_DIR/nvm.sh" && nvm use 24 && node -v
```

## 2. Install Dependencies
```bash
export NVM_DIR="$HOME/.nvm" && \. "$NVM_DIR/nvm.sh" && npm install
```

## 3. Typecheck Code
Run TypeScript static analysis.
```bash
export NVM_DIR="$HOME/.nvm" && \. "$NVM_DIR/nvm.sh" && npm run typecheck
```

## 4. Build Application
Compile the Next.js production build.
```bash
export NVM_DIR="$HOME/.nvm" && \. "$NVM_DIR/nvm.sh" && npm run build
```
