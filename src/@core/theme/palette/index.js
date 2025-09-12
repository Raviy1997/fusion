// const DefaultPalette = (mode, skin) => {
//   // ** Vars
//   const whiteColor = '#FFF'
//   const lightColor = '47, 43, 61'
//   const darkColor = '208, 212, 241'
//   const darkPaperBgColor = '#2F3349'
//   const mainColor = mode === 'light' ? lightColor : darkColor

//   const defaultBgColor = () => {
//     if (skin === 'bordered' && mode === 'light') {
//       return whiteColor
//     } else if (skin === 'bordered' && mode === 'dark') {
//       return darkPaperBgColor
//     } else if (mode === 'light') {
//       return '#F8F7FA'
//     } else return '#25293C'
//   }

//   return {
//     customColors: {
//       dark: darkColor,
//       main: mainColor,
//       light: lightColor,
//       lightPaperBg: whiteColor,
//       darkPaperBg: darkPaperBgColor,
//       bodyBg: mode === 'light' ? '#F8F7FA' : '#25293C',
//       trackBg: mode === 'light' ? '#F1F0F2' : '#363B54',
//       avatarBg: mode === 'light' ? '#DBDADE' : '#4A5072',
//       tableHeaderBg: mode === 'light' ? '#F6F6F7' : '#4A5072'
//     },
//     mode: mode,
//     common: {
//       black: '#000',
//       white: whiteColor
//     },
//     primary: {
//       light: '#8479F2',
//       main: '#7367F0',
//       dark: '#655BD3',
//       contrastText: whiteColor
//     },
//     secondary: {
//       light: '#B2B4B8',
//       main: '#A8AAAE',
//       dark: '#949699',
//       contrastText: whiteColor
//     },
//     error: {
//       light: '#ED6F70',
//       main: '#EA5455',
//       dark: '#CE4A4B',
//       contrastText: whiteColor
//     },
//     warning: {
//       light: '#FFAB5A',
//       main: '#FF9F43',
//       dark: '#E08C3B',
//       contrastText: whiteColor
//     },
//     info: {
//       light: '#1FD5EB',
//       main: '#00CFE8',
//       dark: '#00B6CC',
//       contrastText: whiteColor
//     },
//     success: {
//       light: '#42CE80',
//       main: '#28C76F',
//       dark: '#23AF62',
//       contrastText: whiteColor
//     },
//     grey: {
//       50: '#FAFAFA',
//       100: '#F5F5F5',
//       200: '#EEEEEE',
//       300: '#E0E0E0',
//       400: '#BDBDBD',
//       500: '#9E9E9E',
//       600: '#757575',
//       700: '#616161',
//       800: '#424242',
//       900: '#212121',
//       A100: '#F5F5F5',
//       A200: '#EEEEEE',
//       A400: '#BDBDBD',
//       A700: '#616161'
//     },
//     text: {
//       primary: `rgba(${mainColor}, 0.78)`,
//       secondary: `rgba(${mainColor}, 0.68)`,
//       disabled: `rgba(${mainColor}, 0.42)`
//     },
//     divider: `rgba(${mainColor}, 0.16)`,
//     background: {
//       paper: mode === 'light' ? whiteColor : darkPaperBgColor,
//       default: defaultBgColor()
//     },
//     action: {
//       active: `rgba(${mainColor}, 0.54)`,
//       hover: `rgba(${mainColor}, 0.04)`,
//       selected: `rgba(${mainColor}, 0.06)`,
//       selectedOpacity: 0.06,
//       disabled: `rgba(${mainColor}, 0.26)`,
//       disabledBackground: `rgba(${mainColor}, 0.12)`,
//       focus: `rgba(${mainColor}, 0.12)`
//     }
//   }
// }

// export default DefaultPalette



// const DefaultPalette = (mode, skin) => {
//   // ** Vars
//   const whiteColor = '#FFF'
//   const blackColor = '#000'
//   const lightColor = '47, 43, 61'
//   const darkColor = '208, 212, 241'
//   const darkPaperBgColor = '#2F3349'
//   const mainColor = mode === 'light' ? lightColor : darkColor

//   const defaultBgColor = () => {
//     if (skin === 'bordered' && mode === 'light') {
//       return whiteColor
//     } else if (skin === 'bordered' && mode === 'dark') {
//       return darkPaperBgColor
//     } else if (mode === 'light') {
//       return '#F8F7FA'
//     } else return '#25293C'
//   }

//   return {
//     customColors: {
//       dark: darkColor,
//       main: mainColor,
//       light: lightColor,
//       lightPaperBg: whiteColor,
//       darkPaperBg: darkPaperBgColor,
//       bodyBg: mode === 'light' ? '#F8F7FA' : '#25293C',
//       trackBg: mode === 'light' ? '#F1F0F2' : '#363B54',
//       avatarBg: mode === 'light' ? '#DBDADE' : '#4A5072',
//       tableHeaderBg: mode === 'light' ? '#F6F6F7' : '#4A5072'
//     },
//     mode: mode,
//     common: {
//       black: blackColor,
//       white: whiteColor
//     },
//     primary: {
//       light: '#8479F2',
//       main: '#7367F0',
//       dark: '#655BD3',
//       contrastText: whiteColor
//     },
//     secondary: {
//       light: '#B2B4B8',
//       main: '#A8AAAE',
//       dark: '#949699',
//       contrastText: whiteColor
//     },
//     error: {
//       light: '#ED6F70',
//       main: '#EA5455',
//       dark: '#CE4A4B',
//       contrastText: whiteColor
//     },
//     warning: {
//       light: '#FFAB5A',
//       main: '#FF9F43',
//       dark: '#E08C3B',
//       contrastText: whiteColor
//     },
//     info: {
//       light: '#1FD5EB',
//       main: '#00CFE8',
//       dark: '#00B6CC',
//       contrastText: whiteColor
//     },
//     success: {
//       light: '#42CE80',
//       main: '#28C76F',
//       dark: '#23AF62',
//       contrastText: whiteColor
//     },
//     grey: {
//       50: '#FAFAFA',
//       100: '#F5F5F5',
//       200: '#EEEEEE',
//       300: '#E0E0E0',
//       400: '#BDBDBD',
//       500: '#9E9E9E',
//       600: '#757575',
//       700: '#616161',
//       800: '#424242',
//       900: '#212121',
//       A100: '#F5F5F5',
//       A200: '#EEEEEE',
//       A400: '#BDBDBD',
//       A700: '#616161'
//     },
//     text: {
//       primary: mode === 'light' ? blackColor : `rgba(${mainColor}, 0.78)`,
//       secondary: mode === 'light' ? blackColor : `rgba(${mainColor}, 0.68)`,
//       disabled: `rgba(${mainColor}, 0.42)`
//     },
//     divider: `rgba(${mainColor}, 0.16)`,
//     background: {
//       paper: mode === 'light' ? whiteColor : darkPaperBgColor,
//       default: defaultBgColor()
//     },
//     action: {
//       active: mode === 'light' ? blackColor : `rgba(${mainColor}, 0.54)`,
//       hover: mode === 'light' ? `rgba(${mainColor}, 0.04)` : '#FDB615', // Dark mode hover color
//       selected: mode === 'light' ? whiteColor : '#FDB615', // Light mode selected white, dark mode selected #FDB615
//       selectedOpacity: 0.06,
//       disabled: `rgba(${mainColor}, 0.26)`,
//       disabledBackground: `rgba(${mainColor}, 0.12)`,
//       focus: mode === 'light' ? `rgba(${mainColor}, 0.12)` : '#FDB615'
//     }
//   }
// }

// export default DefaultPalette




// const DefaultPalette = (mode, skin) => {
//   // ** Vars
//   const whiteColor = '#FFF'
//   const blackColor = '#000'
//   const lightColor = '47, 43, 61'
//   const darkColor = '208, 212, 241'
//   const darkPaperBgColor = '#2F3349'
//   const mainColor = mode === 'light' ? lightColor : darkColor

//   const defaultBgColor = () => {
//     if (skin === 'bordered' && mode === 'light') {
//       return whiteColor
//     } else if (skin === 'bordered' && mode === 'dark') {
//       return darkPaperBgColor
//     } else if (mode === 'light') {
//       return '#F8F7FA'
//     } else return '#25293C'
//   }

//   return {
//     customColors: {
//       dark: darkColor,
//       main: mainColor,
//       light: lightColor,
//       lightPaperBg: whiteColor,
//       darkPaperBg: darkPaperBgColor,
//       bodyBg: mode === 'light' ? '#F8F7FA' : '#25293C',
//       trackBg: mode === 'light' ? '#F1F0F2' : '#363B54',
//       avatarBg: mode === 'light' ? '#DBDADE' : '#4A5072',
//       tableHeaderBg: mode === 'light' ? '#F6F6F7' : '#4A5072'
//     },
//     mode: mode,
//     common: {
//       black: blackColor,
//       white: whiteColor
//     },
//     primary: {
//       light: '#8479F2',
//       main: '#FDB615',
//       dark: '#655BD3',
//       contrastText: whiteColor
//     },
//     secondary: {
//       light: '#B2B4B8',
//       main: '#A8AAAE',
//       dark: '#949699',
//       contrastText: whiteColor
//     },
//     error: {
//       light: '#ED6F70',
//       main: '#EA5455',
//       dark: '#CE4A4B',
//       contrastText: whiteColor
//     },
//     warning: {
//       light: '#FFAB5A',
//       main: '#FF9F43',
//       dark: '#E08C3B',
//       contrastText: whiteColor
//     },
//     info: {
//       light: '#1FD5EB',
//       main: '#00CFE8',
//       dark: '#00B6CC',
//       contrastText: whiteColor
//     },
//     success: {
//       light: '#42CE80',
//       main: '#28C76F',
//       dark: '#23AF62',
//       contrastText: whiteColor
//     },
//     grey: {
//       50: '#FAFAFA',
//       100: '#F5F5F5',
//       200: '#EEEEEE',
//       300: '#E0E0E0',
//       400: '#BDBDBD',
//       500: '#9E9E9E',
//       600: '#757575',
//       700: '#616161',
//       800: '#424242',
//       900: '#212121',
//       A100: '#F5F5F5',
//       A200: '#EEEEEE',
//       A400: '#BDBDBD',
//       A700: '#616161'
//     },
//     text: {
//       primary: mode === 'light' ? blackColor : `rgba(${mainColor}, 0.78)`,
//       secondary: mode === 'light' ? blackColor : `rgba(${mainColor}, 0.68)`,
//       disabled: `rgba(${mainColor}, 0.42)`
//     },
//     divider: `rgba(${mainColor}, 0.16)`,
//     background: {
//       paper: mode === 'light' ? whiteColor : darkPaperBgColor,
//       default: defaultBgColor()
//     },
//     action: {
//       active: '#FDB615', // Both light and dark modes use this
//       hover: '#FDB615', // Hover color for both modes
//       selected: '#FDB615', // Selected color for both modes
//       selectedOpacity: 0.06,
//       disabled: `rgba(${mainColor}, 0.26)`,
//       disabledBackground: `rgba(${mainColor}, 0.12)`,
//       focus: '#FDB615' // Focus color for both modes
//     }
//   }
// }

// export default DefaultPalette



// const DefaultPalette = (mode, skin) => {
//   // ** Vars
//   const whiteColor = '#FFF'
//   const blackColor = '#000'
//   const lightColor = '47, 43, 61'
//   const darkColor = '208, 212, 241'
//   const darkPaperBgColor = '#2F3349'
//   const mainColor = mode === 'light' ? lightColor : darkColor

//   const defaultBgColor = () => {
//     if (skin === 'bordered' && mode === 'light') {
//       return whiteColor
//     } else if (skin === 'bordered' && mode === 'dark') {
//       return darkPaperBgColor
//     } else if (mode === 'light') {
//       return '#F8F7FA'
//     } else return '#25293C'
//   }

//   return {
//     customColors: {
//       dark: darkColor,
//       main: mainColor,
//       light: lightColor,
//       lightPaperBg: whiteColor,
//       darkPaperBg: darkPaperBgColor,
//       bodyBg: mode === 'light' ? '#F8F7FA' : '#25293C',
//       trackBg: mode === 'light' ? '#F1F0F2' : '#363B54',
//       avatarBg: mode === 'light' ? '#DBDADE' : '#4A5072',
//       tableHeaderBg: mode === 'light' ? '#F6F6F7' : '#4A5072'
//     },
//     mode: mode,
//     common: {
//       black: blackColor,
//       white: whiteColor
//     },
//     primary: {
//       light: '#8479F2',
//       main: '#FDB615',
//       dark: '#655BD3',
//       contrastText: whiteColor
//     },
//     secondary: {
//       light: '#B2B4B8',
//       main: '#A8AAAE',
//       dark: '#949699',
//       contrastText: whiteColor
//     },
//     error: {
//       light: '#ED6F70',
//       main: '#EA5455',
//       dark: '#CE4A4B',
//       contrastText: whiteColor
//     },
//     warning: {
//       light: '#FFAB5A',
//       main: '#FF9F43',
//       dark: '#E08C3B',
//       contrastText: whiteColor
//     },
//     info: {
//       light: '#1FD5EB',
//       main: '#00CFE8',
//       dark: '#00B6CC',
//       contrastText: whiteColor
//     },
//     success: {
//       light: '#42CE80',
//       main: '#28C76F',
//       dark: '#23AF62',
//       contrastText: whiteColor
//     },
//     grey: {
//       50: '#FAFAFA',
//       100: '#F5F5F5',
//       200: '#EEEEEE',
//       300: '#E0E0E0',
//       400: '#BDBDBD',
//       500: '#9E9E9E',
//       600: '#757575',
//       700: '#616161',
//       800: '#424242',
//       900: '#212121',
//       A100: '#F5F5F5',
//       A200: '#EEEEEE',
//       A400: '#BDBDBD',
//       A700: '#616161'
//     },
//     text: {
//       primary: mode === 'light' ? blackColor : `rgba(${mainColor}, 0.78)`,
//       secondary: mode === 'light' ? blackColor : `rgba(${mainColor}, 0.68)`,
//       disabled: `rgba(${mainColor}, 0.42)`,
//       contrast: whiteColor // Ensure white text on hover, active, and selected states
//     },
//     divider: `rgba(${mainColor}, 0.16)`,
//     background: {
//       paper: mode === 'light' ? whiteColor : darkPaperBgColor,
//       default: defaultBgColor()
//     },
//     action: {
//       active: '#FDB615', // Background color for active state
//       hover: '#FDB615', // Background color for hover state
//       selected: '#FDB615', // Background color for selected state
//       selectedOpacity: 0.06,
//       disabled: `rgba(${mainColor}, 0.26)`,
//       disabledBackground: `rgba(${mainColor}, 0.12)`,
//       focus: '#FDB615', // Background color for focus state
//       contrastText: whiteColor // Ensures text is white when hovered, active, or selected
//     }
//   }
// }

// export default DefaultPalette




const DefaultPalette = (mode, skin) => {
  // ** Vars
  const whiteColor = '#FFF'
  const blackColor = '#000'

  // Keep raw RGB numbers for rgba()
  const lightRgb = '47, 43, 61'
  const darkRgb = '208, 212, 241'

  // Full rgb() strings for solid colors
  const lightColor = `rgb(${lightRgb})`
  const darkColor = `rgb(${darkRgb})`

  // Choose colors based on mode
  const mainRgb = mode === 'light' ? lightRgb : darkRgb
  const mainColor = mode === 'light' ? lightColor : darkColor
  const darkPaperBgColor = '#2F3349'

  const defaultBgColor = () => {
    if (skin === 'bordered' && mode === 'light') {
      return whiteColor
    } else if (skin === 'bordered' && mode === 'dark') {
      return darkPaperBgColor
    } else if (mode === 'light') {
      return '#F8F7FA'
    } else return '#25293C'
  }

  return {
    customColors: {
      dark: darkColor,
      main: mainColor,
      light: lightColor,
      lightPaperBg: whiteColor,
      darkPaperBg: darkPaperBgColor,
      bodyBg: mode === 'light' ? '#F8F7FA' : '#25293C',
      trackBg: mode === 'light' ? '#F1F0F2' : '#363B54',
      avatarBg: mode === 'light' ? '#DBDADE' : '#4A5072',
      tableHeaderBg: mode === 'light' ? '#F6F6F7' : '#4A5072'
    },
    mode: mode,
    common: {
      black: blackColor,
      white: whiteColor
    },
    primary: {
      light: '#8479F2',
      main: '#FDB615',
      dark: '#655BD3',
      contrastText: whiteColor
    },
    secondary: {
      light: '#B2B4B8',
      main: '#A8AAAE',
      dark: '#949699',
      contrastText: whiteColor
    },
    error: {
      light: '#ED6F70',
      main: '#EA5455',
      dark: '#CE4A4B',
      contrastText: whiteColor
    },
    warning: {
      light: '#FFAB5A',
      main: '#FF9F43',
      dark: '#E08C3B',
      contrastText: whiteColor
    },
    info: {
      light: '#1FD5EB',
      main: '#00CFE8',
      dark: '#00B6CC',
      contrastText: whiteColor
    },
    success: {
      light: '#42CE80',
      main: '#28C76F',
      dark: '#23AF62',
      contrastText: whiteColor
    },
    grey: {
      50: '#FAFAFA',
      100: '#F5F5F5',
      200: '#EEEEEE',
      300: '#E0E0E0',
      400: '#BDBDBD',
      500: '#9E9E9E',
      600: '#757575',
      700: '#616161',
      800: '#424242',
      900: '#212121',
      A100: '#F5F5F5',
      A200: '#EEEEEE',
      A400: '#BDBDBD',
      A700: '#616161'
    },
    text: {
      primary: mode === 'light' ? blackColor : `rgba(${mainRgb}, 0.87)`,
      secondary: mode === 'light' ? blackColor : `rgba(${mainRgb}, 0.68)`,
      disabled: `rgba(${mainRgb}, 0.42)`
    },
    divider: `rgba(${mainRgb}, 0.16)`,
    background: {
      paper: mode === 'light' ? whiteColor : darkPaperBgColor,
      default: defaultBgColor()
    },
    action: {
      active: '#FDB615',
      hover: '#FDB615',
      selected: '#FDB615',
      focus: '#FDB615',
      selectedOpacity: 0.06,
      disabled: `rgba(${mainRgb}, 0.26)`,
      disabledBackground: `rgba(${mainRgb}, 0.12)`,
      overrideTextColor: whiteColor
    }
  }
}


export default DefaultPalette

