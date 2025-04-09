import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { SupportedLanguage } from '@shared/types';

interface LanguageSettingItemProps {
  language: {
    name: SupportedLanguage;
    icon: string;
    enabled: boolean;
    packageManager: string;
  };
  onToggle: (language: SupportedLanguage, enabled: boolean) => void;
}

const LanguageSettingItem = ({ language, onToggle }: LanguageSettingItemProps) => {
  return (
    <div className="flex items-center justify-between p-4 border-b border-neutral-200">
      <div className="flex items-center">
        <div className="p-2 bg-neutral-100 rounded-md text-neutral-500 mr-4">
          <span className={`mdi ${language.icon} text-xl`}></span>
        </div>
        <div>
          <h3 className="font-medium text-neutral-500">{language.name}</h3>
          <p className="text-sm text-neutral-300">Package manager: {language.packageManager}</p>
        </div>
      </div>
      <div className="flex items-center">
        <Switch 
          id={`switch-${language.name}`} 
          checked={language.enabled}
          onCheckedChange={(checked) => onToggle(language.name, checked)}
          className="mr-2"
        />
        <Label htmlFor={`switch-${language.name}`} className="text-sm text-neutral-400">
          {language.enabled ? 'Enabled' : 'Disabled'}
        </Label>
      </div>
    </div>
  );
};

const LanguageSettings = () => {
  const [languages, setLanguages] = useState([
    { name: 'JavaScript' as SupportedLanguage, icon: 'mdi-language-javascript', enabled: true, packageManager: 'npm' },
    { name: 'TypeScript' as SupportedLanguage, icon: 'mdi-language-typescript', enabled: true, packageManager: 'npm' },
    { name: 'Python' as SupportedLanguage, icon: 'mdi-language-python', enabled: true, packageManager: 'pip' },
    { name: 'Java' as SupportedLanguage, icon: 'mdi-language-java', enabled: true, packageManager: 'maven' },
    { name: 'C#' as SupportedLanguage, icon: 'mdi-language-csharp', enabled: false, packageManager: 'nuget' },
    { name: 'Ruby' as SupportedLanguage, icon: 'mdi-language-ruby', enabled: false, packageManager: 'gem' },
    { name: 'PHP' as SupportedLanguage, icon: 'mdi-language-php', enabled: false, packageManager: 'composer' },
    { name: 'Go' as SupportedLanguage, icon: 'mdi-language-go', enabled: false, packageManager: 'go' },
  ]);

  const handleToggleLanguage = (language: SupportedLanguage, enabled: boolean) => {
    setLanguages(prevLanguages => 
      prevLanguages.map(lang => 
        lang.name === language ? { ...lang, enabled } : lang
      )
    );
  };

  return (
    <div>
      <div className="mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between">
          <div>
            <h1 className="text-2xl font-medium text-neutral-500 mb-1">Language Settings</h1>
            <p className="text-neutral-300">Configure supported programming languages and package managers</p>
          </div>
          <div className="flex items-center space-x-3 mt-4 md:mt-0">
            <Button 
              variant="outline"
              className="bg-white text-neutral-400 border border-neutral-200 px-4 py-2 flex items-center shadow-sm hover:bg-neutral-100"
            >
              <span className="mdi mdi-refresh text-lg mr-1"></span>
              Reset to Default
            </Button>
            <Button 
              className="bg-primary text-white px-4 py-2 flex items-center shadow-sm hover:bg-primary-dark"
            >
              <span className="mdi mdi-content-save text-lg mr-1"></span>
              Save Settings
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <Card>
          <CardHeader className="border-b border-neutral-200">
            <CardTitle className="text-lg font-medium text-neutral-500">Supported Languages</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {languages.map((language) => (
              <LanguageSettingItem 
                key={language.name} 
                language={language} 
                onToggle={handleToggleLanguage} 
              />
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-neutral-200">
            <CardTitle className="text-lg font-medium text-neutral-500">Parser Settings</CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            <div>
              <h3 className="font-medium text-neutral-500 mb-2">Code Parsing Depth</h3>
              <div className="flex items-center space-x-2">
                <Label htmlFor="parsing-depth" className="w-32 text-sm text-neutral-400">Parser Depth:</Label>
                <select id="parsing-depth" className="border border-neutral-200 rounded-md p-2 text-sm text-neutral-500">
                  <option value="simple">Simple (Faster)</option>
                  <option value="standard" selected>Standard</option>
                  <option value="detailed">Detailed (Slower)</option>
                </select>
              </div>
            </div>
            <div>
              <h3 className="font-medium text-neutral-500 mb-2">AST Analysis</h3>
              <div className="flex items-center space-x-2">
                <Switch id="switch-ast" defaultChecked />
                <Label htmlFor="switch-ast" className="text-sm text-neutral-400">
                  Enable Abstract Syntax Tree analysis for deeper code understanding
                </Label>
              </div>
            </div>
            <div>
              <h3 className="font-medium text-neutral-500 mb-2">Comment Preservation</h3>
              <div className="flex items-center space-x-2">
                <Switch id="switch-comments" defaultChecked />
                <Label htmlFor="switch-comments" className="text-sm text-neutral-400">
                  Preserve comments during code integration
                </Label>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="border-b border-neutral-200">
            <CardTitle className="text-lg font-medium text-neutral-500">Package Manager Settings</CardTitle>
          </CardHeader>
          <CardContent className="p-4 space-y-4">
            <div>
              <h3 className="font-medium text-neutral-500 mb-2">Version Resolution Strategy</h3>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <input type="radio" id="latest" name="version-strategy" defaultChecked />
                  <Label htmlFor="latest" className="text-sm text-neutral-500">
                    Always use latest stable version
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <input type="radio" id="compatible" name="version-strategy" />
                  <Label htmlFor="compatible" className="text-sm text-neutral-500">
                    Use highest compatible version
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <input type="radio" id="manual" name="version-strategy" />
                  <Label htmlFor="manual" className="text-sm text-neutral-500">
                    Manual resolution (always ask)
                  </Label>
                </div>
              </div>
            </div>
            <div>
              <h3 className="font-medium text-neutral-500 mb-2">Security Scanning</h3>
              <div className="flex items-center space-x-2">
                <Switch id="switch-security" defaultChecked />
                <Label htmlFor="switch-security" className="text-sm text-neutral-400">
                  Scan dependencies for known security vulnerabilities
                </Label>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LanguageSettings;
