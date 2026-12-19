/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ['Poppins', 'system-ui', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        iema: {
          blue: '#1351B4',
          'blue-dark': '#0C326F',
          'blue-light': '#2670E8',
          'blue-pale': '#EFF5FF',
          accent: '#1671D9',
          green: '#168821',
          'green-light': '#EDFAEE',
          yellow: '#FFCD07',
          'yellow-light': '#FFF8D9',
          red: '#E52207',
          'red-light': '#FDECEA',
          gray: '#F8F9FA',
          'gray-2': '#EDEFF2',
          'gray-3': '#D0D5DD',
          'gray-4': '#9AA1AC',
          'gray-5': '#5C6670',
          'gray-6': '#333333',
        },
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(0,0,0,.08), 0 1px 2px -1px rgba(0,0,0,.04)',
        'card-md': '0 4px 6px -1px rgba(0,0,0,.07), 0 2px 4px -2px rgba(0,0,0,.05)',
        'card-lg': '0 10px 15px -3px rgba(0,0,0,.07), 0 4px 6px -4px rgba(0,0,0,.04)',
      },
    },
  },
  plugins: [],
};
