import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useEffect, useState } from 'react';

export const themes = {
  neon: { id: 'neon', name: 'Neon', bg1: '#121212', bg2: '#000000', card: '#1E1E1E', primary: '#BB86FC', text: '#FFFFFF', subText: '#CCCCCC', border: '#333333' },
  paz: { id: 'paz', name: 'Paz Interior', bg1: '#E0EAFC', bg2: '#CFDEF3', card: '#FFFFFF', primary: '#0077B6', text: '#121212', subText: '#555555', border: '#DDDDDD' },
  natureza: { id: 'natureza', name: 'Natureza', bg1: '#0F1A15', bg2: '#040806', card: '#162B22', primary: '#10B981', text: '#E0E0E0', subText: '#9CA3AF', border: '#1F3D30' }
};

export const ThemeContext = createContext<any>(null);

export const ThemeProvider = ({ children }: any) => {
  const [theme, setTheme] = useState(themes.neon);
  const [isThemeLoaded, setIsThemeLoaded] = useState(false);

  useEffect(() => {
    carregarTema();
  }, []);

  const carregarTema = async () => {
    const temaSalvo = await AsyncStorage.getItem('@tema_app');
    if (temaSalvo && themes[temaSalvo]) {
      setTheme(themes[temaSalvo]);
    }
    setIsThemeLoaded(true);
  };

  const changeTheme = async (themeId: string) => {
    setTheme(themes[themeId]);
    await AsyncStorage.setItem('@tema_app', themeId);
  };

  return (
    <ThemeContext.Provider value={{ theme, changeTheme, isThemeLoaded }}>
      {children}
    </ThemeContext.Provider>
  );
};