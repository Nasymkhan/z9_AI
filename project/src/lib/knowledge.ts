// Small local knowledge base used to power Z9 AI's canned-but-useful
// answers for explanations, coding help, and translations.

export const EXPLANATIONS: Record<string, string> = {
  "artificial intelligence":
    "Artificial Intelligence (AI) is the ability of a computer system to perform tasks that normally need human intelligence — like understanding language, recognizing patterns, and making decisions.",
  ai: "AI (Artificial Intelligence) refers to machines or software built to mimic human reasoning — understanding language, learning from data, and solving problems.",
  "machine learning":
    "Machine Learning is a branch of AI where systems learn patterns from data instead of being explicitly programmed, improving their accuracy over time as they see more examples.",
  chatbot:
    "A chatbot is a program designed to simulate conversation with users, usually to answer questions, assist with tasks, or provide support — like me, Z9 AI!",
  api: "An API (Application Programming Interface) is a set of rules that lets one piece of software talk to another — for example, an app requesting data from a server.",
  react:
    "React is a JavaScript library for building user interfaces using reusable components. It efficiently updates the screen using a virtual DOM.",
  javascript:
    "JavaScript is a programming language used to make websites interactive. It runs in the browser and also on servers (via Node.js).",
  python:
    "Python is a beginner-friendly, high-level programming language known for its clean syntax. It's widely used in web development, data science, automation, and AI.",
  html: "HTML (HyperText Markup Language) is the standard markup language used to structure content on the web — headings, paragraphs, images, links, and more.",
  css: "CSS (Cascading Style Sheets) is used to style HTML content — controlling colors, layout, fonts, and animations on a webpage.",
  database:
    "A database is an organized collection of data stored electronically, so it can be easily accessed, managed, and updated — for example, MySQL, PostgreSQL, or MongoDB.",
  sql: "SQL (Structured Query Language) is used to communicate with and manage data inside relational databases — for example, SELECT, INSERT, UPDATE, DELETE.",
  cloud:
    "Cloud computing means using remote servers over the internet to store data, run applications, and manage services, instead of relying only on a local computer.",
  blockchain:
    "Blockchain is a distributed digital ledger that records transactions across many computers, making the data secure, transparent, and difficult to alter.",
  algorithm:
    "An algorithm is a step-by-step set of instructions used to solve a problem or complete a task — the foundation of all computer programs.",
  variable:
    "A variable is a named container used in programming to store a value, like a number or text, that your program can use and change later.",
  function:
    "A function is a reusable block of code that performs a specific task. You can call it whenever you need that task done, often with different inputs.",
  loop: "A loop lets a program repeat a block of code multiple times — common types include 'for' loops and 'while' loops.",
  recursion:
    "Recursion is when a function calls itself to solve smaller pieces of a problem, until it reaches a simple base case.",
  internet:
    "The internet is a global network of connected computers that communicate using standardized protocols, allowing data and information to be shared worldwide.",
  gravity:
    "Gravity is the natural force of attraction between objects with mass — it's what keeps our feet on the ground and planets orbiting the sun.",
  photosynthesis:
    "Photosynthesis is the process plants use to convert sunlight, water, and carbon dioxide into glucose (energy) and oxygen.",
  "z9 ai":
    "Z9 AI v1.2 is me! A smart conversational assistant built to understand natural language, correct spelling automatically, hold context, and help with coding, learning, and everyday questions.",
};

export interface CodeSnippet {
  keywords: string[];
  title: string;
  python: string;
  javascript: string;
  note?: string;
}

export const CODE_SNIPPETS: CodeSnippet[] = [
  {
    keywords: ["reverse", "string"],
    title: "Reverse a string",
    python: `def reverse_string(s):\n    return s[::-1]\n\nprint(reverse_string("hello"))  # olleh`,
    javascript: `function reverseString(s) {\n  return s.split("").reverse().join("");\n}\n\nconsole.log(reverseString("hello")); // olleh`,
  },
  {
    keywords: ["fibonacci"],
    title: "Fibonacci sequence",
    python: `def fibonacci(n):\n    a, b = 0, 1\n    result = []\n    for _ in range(n):\n        result.append(a)\n        a, b = b, a + b\n    return result\n\nprint(fibonacci(10))`,
    javascript: `function fibonacci(n) {\n  const result = [];\n  let a = 0, b = 1;\n  for (let i = 0; i < n; i++) {\n    result.push(a);\n    [a, b] = [b, a + b];\n  }\n  return result;\n}\n\nconsole.log(fibonacci(10));`,
  },
  {
    keywords: ["factorial"],
    title: "Factorial",
    python: `def factorial(n):\n    return 1 if n <= 1 else n * factorial(n - 1)\n\nprint(factorial(5))  # 120`,
    javascript: `function factorial(n) {\n  return n <= 1 ? 1 : n * factorial(n - 1);\n}\n\nconsole.log(factorial(5)); // 120`,
  },
  {
    keywords: ["prime", "number"],
    title: "Check for a prime number",
    python: `def is_prime(n):\n    if n < 2:\n        return False\n    for i in range(2, int(n ** 0.5) + 1):\n        if n % i == 0:\n            return False\n    return True\n\nprint(is_prime(17))  # True`,
    javascript: `function isPrime(n) {\n  if (n < 2) return false;\n  for (let i = 2; i <= Math.sqrt(n); i++) {\n    if (n % i === 0) return false;\n  }\n  return true;\n}\n\nconsole.log(isPrime(17)); // true`,
  },
  {
    keywords: ["palindrome"],
    title: "Check for a palindrome",
    python: `def is_palindrome(s):\n    clean = s.lower().replace(" ", "")\n    return clean == clean[::-1]\n\nprint(is_palindrome("Racecar"))  # True`,
    javascript: `function isPalindrome(s) {\n  const clean = s.toLowerCase().replaceAll(" ", "");\n  return clean === clean.split("").reverse().join("");\n}\n\nconsole.log(isPalindrome("Racecar")); // true`,
  },
  {
    keywords: ["sort", "array", "list"],
    title: "Sort an array",
    python: `numbers = [5, 2, 9, 1, 5]\nnumbers.sort()\nprint(numbers)  # [1, 2, 5, 5, 9]`,
    javascript: `const numbers = [5, 2, 9, 1, 5];\nnumbers.sort((a, b) => a - b);\nconsole.log(numbers); // [1, 2, 5, 5, 9]`,
  },
  {
    keywords: ["bubble", "sort"],
    title: "Bubble sort",
    python: `def bubble_sort(arr):\n    n = len(arr)\n    for i in range(n):\n        for j in range(n - i - 1):\n            if arr[j] > arr[j + 1]:\n                arr[j], arr[j + 1] = arr[j + 1], arr[j]\n    return arr\n\nprint(bubble_sort([5, 2, 9, 1]))`,
    javascript: `function bubbleSort(arr) {\n  for (let i = 0; i < arr.length; i++) {\n    for (let j = 0; j < arr.length - i - 1; j++) {\n      if (arr[j] > arr[j + 1]) {\n        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];\n      }\n    }\n  }\n  return arr;\n}\n\nconsole.log(bubbleSort([5, 2, 9, 1]));`,
  },
  {
    keywords: ["binary", "search"],
    title: "Binary search",
    python: `def binary_search(arr, target):\n    low, high = 0, len(arr) - 1\n    while low <= high:\n        mid = (low + high) // 2\n        if arr[mid] == target:\n            return mid\n        elif arr[mid] < target:\n            low = mid + 1\n        else:\n            high = mid - 1\n    return -1\n\nprint(binary_search([1, 3, 5, 7, 9], 7))  # 3`,
    javascript: `function binarySearch(arr, target) {\n  let low = 0, high = arr.length - 1;\n  while (low <= high) {\n    const mid = Math.floor((low + high) / 2);\n    if (arr[mid] === target) return mid;\n    if (arr[mid] < target) low = mid + 1;\n    else high = mid - 1;\n  }\n  return -1;\n}\n\nconsole.log(binarySearch([1, 3, 5, 7, 9], 7)); // 3`,
  },
  {
    keywords: ["sum", "array", "total"],
    title: "Sum of an array",
    python: `numbers = [1, 2, 3, 4, 5]\ntotal = sum(numbers)\nprint(total)  # 15`,
    javascript: `const numbers = [1, 2, 3, 4, 5];\nconst total = numbers.reduce((a, b) => a + b, 0);\nconsole.log(total); // 15`,
  },
  {
    keywords: ["fetch", "api", "request"],
    title: "Fetch data from an API",
    python: `import requests\n\nresponse = requests.get("https://api.example.com/data")\ndata = response.json()\nprint(data)`,
    javascript: `fetch("https://api.example.com/data")\n  .then((res) => res.json())\n  .then((data) => console.log(data))\n  .catch((err) => console.error(err));`,
  },
];

interface Phrase {
  en: string;
  es: string;
  fr: string;
  de: string;
  hi: string;
  ar: string;
  zh: string;
}

export const PHRASES: Phrase[] = [
  { en: "hello", es: "hola", fr: "bonjour", de: "hallo", hi: "नमस्ते", ar: "مرحبا", zh: "你好" },
  { en: "thank you", es: "gracias", fr: "merci", de: "danke", hi: "धन्यवाद", ar: "شكرا", zh: "谢谢" },
  { en: "how are you", es: "¿cómo estás?", fr: "comment ça va ?", de: "wie geht's?", hi: "आप कैसे हैं?", ar: "كيف حالك؟", zh: "你好吗？" },
  { en: "goodbye", es: "adiós", fr: "au revoir", de: "auf wiedersehen", hi: "अलविदा", ar: "وداعا", zh: "再见" },
  { en: "yes", es: "sí", fr: "oui", de: "ja", hi: "हाँ", ar: "نعم", zh: "是的" },
  { en: "no", es: "no", fr: "non", de: "nein", hi: "नहीं", ar: "لا", zh: "不" },
  { en: "please", es: "por favor", fr: "s'il vous plaît", de: "bitte", hi: "कृपया", ar: "من فضلك", zh: "请" },
  { en: "i love you", es: "te amo", fr: "je t'aime", de: "ich liebe dich", hi: "मैं तुमसे प्यार करता हूँ", ar: "أحبك", zh: "我爱你" },
  { en: "good morning", es: "buenos días", fr: "bonjour", de: "guten morgen", hi: "सुप्रभात", ar: "صباح الخير", zh: "早上好" },
  { en: "good night", es: "buenas noches", fr: "bonne nuit", de: "gute nacht", hi: "शुभ रात्रि", ar: "تصبح على خير", zh: "晚安" },
  { en: "sorry", es: "lo siento", fr: "désolé", de: "es tut mir leid", hi: "माफ़ करना", ar: "آسف", zh: "对不起" },
  { en: "welcome", es: "bienvenido", fr: "bienvenue", de: "willkommen", hi: "स्वागत है", ar: "أهلا وسهلا", zh: "欢迎" },
];

export const LANGUAGE_NAMES: Record<string, string> = {
  en: "English",
  es: "Spanish",
  fr: "French",
  de: "German",
  hi: "Hindi",
  ar: "Arabic",
  zh: "Chinese",
};
