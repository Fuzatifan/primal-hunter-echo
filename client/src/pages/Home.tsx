import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect, useRef } from "react";
import { Volume2, VolumeX, Swords, Heart, Zap, Trophy, MapPin } from "lucide-react";

type GameScene = "intro" | "forest" | "cave" | "boss" | "victory";

interface PlayerStats {
  health: number;
  maxHealth: number;
  level: number;
  experience: number;
  skills: string[];
}

export default function Home() {
  const [currentScene, setCurrentScene] = useState<GameScene>("intro");
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [playerStats, setPlayerStats] = useState<PlayerStats>({
    health: 100,
    maxHealth: 100,
    level: 1,
    experience: 0,
    skills: ["Chasse de base"]
  });
  const [gameLog, setGameLog] = useState<string[]>(["Bienvenue dans The Primal Hunter: L'Écho du Chasseur"]);
  
  const audioContextRef = useRef<AudioContext | null>(null);

  useEffect(() => {
    // Initialiser le contexte audio
    if (typeof window !== "undefined" && !audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
  }, []);

  const playSound = (frequency: number, duration: number, type: OscillatorType = "sine") => {
    if (!audioContextRef.current) return;
    
    const oscillator = audioContextRef.current.createOscillator();
    const gainNode = audioContextRef.current.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContextRef.current.destination);
    
    oscillator.frequency.value = frequency;
    oscillator.type = type;
    
    gainNode.gain.setValueAtTime(0.3, audioContextRef.current.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContextRef.current.currentTime + duration);
    
    oscillator.start(audioContextRef.current.currentTime);
    oscillator.stop(audioContextRef.current.currentTime + duration);
  };

  const playTransitionSound = () => {
    // Son de transition entre scènes
    playSound(440, 0.2, "sine");
    setTimeout(() => playSound(554, 0.2, "sine"), 200);
    setTimeout(() => playSound(659, 0.3, "sine"), 400);
  };

  const playDiscoverySound = () => {
    // Son de découverte d'objet rare
    playSound(880, 0.1, "triangle");
    setTimeout(() => playSound(1047, 0.1, "triangle"), 100);
    setTimeout(() => playSound(1319, 0.2, "triangle"), 200);
  };

  const playCombatSound = () => {
    // Son de combat
    playSound(220, 0.15, "sawtooth");
    setTimeout(() => playSound(185, 0.15, "sawtooth"), 150);
  };

  const playVictorySound = () => {
    // Son de victoire
    playSound(523, 0.15, "sine");
    setTimeout(() => playSound(659, 0.15, "sine"), 150);
    setTimeout(() => playSound(784, 0.15, "sine"), 300);
    setTimeout(() => playSound(1047, 0.4, "sine"), 450);
  };

  const playLevelUpSound = () => {
    // Son de gain de niveau
    playSound(659, 0.1, "triangle");
    setTimeout(() => playSound(784, 0.1, "triangle"), 100);
    setTimeout(() => playSound(988, 0.1, "triangle"), 200);
    setTimeout(() => playSound(1319, 0.3, "triangle"), 300);
  };

  const addLog = (message: string) => {
    setGameLog(prev => [...prev, message].slice(-5));
  };

  const changeScene = (newScene: GameScene) => {
    playTransitionSound();
    setCurrentScene(newScene);
    addLog(`Vous entrez dans: ${getSceneName(newScene)}`);
  };

  const getSceneName = (scene: GameScene): string => {
    const names = {
      intro: "Introduction",
      forest: "Forêt Primordiale",
      cave: "Caverne Obscure",
      boss: "Repaire du Boss",
      victory: "Victoire"
    };
    return names[scene];
  };

  const handleCombat = () => {
    playCombatSound();
    const damage = Math.floor(Math.random() * 20) + 10;
    setPlayerStats(prev => ({
      ...prev,
      health: Math.max(0, prev.health - damage)
    }));
    addLog(`Combat! Vous subissez ${damage} points de dégâts`);
    
    // Gain d'expérience
    setTimeout(() => {
      const expGain = Math.floor(Math.random() * 30) + 20;
      setPlayerStats(prev => {
        const newExp = prev.experience + expGain;
        if (newExp >= 100) {
          playLevelUpSound();
          addLog(`Niveau supérieur! Vous êtes maintenant niveau ${prev.level + 1}`);
          return {
            ...prev,
            level: prev.level + 1,
            experience: newExp - 100,
            maxHealth: prev.maxHealth + 20,
            health: prev.maxHealth + 20
          };
        }
        return { ...prev, experience: newExp };
      });
      addLog(`Vous gagnez ${expGain} points d'expérience`);
    }, 1000);
  };

  const handleDiscovery = () => {
    playDiscoverySound();
    const items = ["Épée Légendaire", "Armure Mystique", "Potion Rare", "Artefact Ancien"];
    const item = items[Math.floor(Math.random() * items.length)];
    addLog(`Découverte! Vous trouvez: ${item}`);
  };

  const handleHeal = () => {
    playSound(523, 0.3, "sine");
    setPlayerStats(prev => ({
      ...prev,
      health: Math.min(prev.maxHealth, prev.health + 30)
    }));
    addLog("Vous vous reposez et récupérez 30 points de vie");
  };

  const renderScene = () => {
    switch (currentScene) {
      case "intro":
        return (
          <div className="space-y-6 text-center">
            <div className="space-y-2">
              <h2 className="text-4xl font-bold text-amber-600">The Primal Hunter</h2>
              <p className="text-2xl text-amber-500">L'Écho du Chasseur</p>
            </div>
            <p className="text-lg text-gray-300 max-w-2xl mx-auto">
              Dans un monde où la nature règne en maître, vous êtes un chasseur primordial. 
              Votre voyage commence dans une forêt ancienne, où des créatures légendaires 
              attendent d'être découvertes...
            </p>
            <Button 
              size="lg" 
              className="bg-amber-600 hover:bg-amber-700"
              onClick={() => changeScene("forest")}
            >
              Commencer l'Aventure
            </Button>
          </div>
        );

      case "forest":
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-green-400">
              <MapPin className="w-6 h-6" />
              <h2 className="text-2xl font-bold">Forêt Primordiale</h2>
            </div>
            <p className="text-gray-300">
              Les arbres anciens s'élèvent autour de vous. Des bruits étranges résonnent 
              dans les profondeurs de la forêt. Que voulez-vous faire ?
            </p>
            <div className="grid grid-cols-2 gap-3">
              <Button onClick={handleCombat} variant="destructive">
                <Swords className="w-4 h-4 mr-2" />
                Chasser
              </Button>
              <Button onClick={handleDiscovery} className="bg-purple-600 hover:bg-purple-700">
                <Trophy className="w-4 h-4 mr-2" />
                Explorer
              </Button>
              <Button onClick={handleHeal} className="bg-green-600 hover:bg-green-700">
                <Heart className="w-4 h-4 mr-2" />
                Se reposer
              </Button>
              <Button onClick={() => changeScene("cave")} className="bg-blue-600 hover:bg-blue-700">
                Entrer dans la caverne
              </Button>
            </div>
          </div>
        );

      case "cave":
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-blue-400">
              <MapPin className="w-6 h-6" />
              <h2 className="text-2xl font-bold">Caverne Obscure</h2>
            </div>
            <p className="text-gray-300">
              L'obscurité vous enveloppe. Des cristaux lumineux éclairent faiblement le chemin. 
              Vous sentez une présence puissante plus profondément dans la caverne...
            </p>
            <div className="grid grid-cols-2 gap-3">
              <Button onClick={handleCombat} variant="destructive">
                <Swords className="w-4 h-4 mr-2" />
                Combattre
              </Button>
              <Button onClick={handleDiscovery} className="bg-purple-600 hover:bg-purple-700">
                <Trophy className="w-4 h-4 mr-2" />
                Chercher des trésors
              </Button>
              <Button onClick={() => changeScene("forest")} variant="outline">
                Retourner à la forêt
              </Button>
              <Button 
                onClick={() => changeScene("boss")} 
                className="bg-red-600 hover:bg-red-700"
                disabled={playerStats.level < 2}
              >
                Affronter le Boss {playerStats.level < 2 && "(Niveau 2 requis)"}
              </Button>
            </div>
          </div>
        );

      case "boss":
        return (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-red-400">
              <Swords className="w-6 h-6" />
              <h2 className="text-2xl font-bold">Le Gardien Primordial</h2>
            </div>
            <p className="text-gray-300">
              Une créature massive se dresse devant vous, ses yeux brillant d'une lueur ancienne. 
              C'est le Gardien Primordial, protecteur de ces terres depuis des millénaires !
            </p>
            <div className="grid grid-cols-2 gap-3">
              <Button 
                onClick={() => {
                  playCombatSound();
                  setTimeout(() => {
                    playVictorySound();
                    changeScene("victory");
                  }, 1000);
                }} 
                variant="destructive"
                size="lg"
              >
                <Swords className="w-4 h-4 mr-2" />
                Combat Final
              </Button>
              <Button onClick={() => changeScene("cave")} variant="outline">
                Battre en retraite
              </Button>
            </div>
          </div>
        );

      case "victory":
        return (
          <div className="space-y-6 text-center">
            <Trophy className="w-24 h-24 mx-auto text-yellow-400" />
            <div className="space-y-2">
              <h2 className="text-4xl font-bold text-yellow-400">Victoire !</h2>
              <p className="text-xl text-yellow-300">Le Gardien est vaincu</p>
            </div>
            <p className="text-lg text-gray-300 max-w-2xl mx-auto">
              Vous avez triomphé du Gardien Primordial ! Les légendes parleront de votre 
              courage pendant des générations. Vous êtes désormais le nouveau protecteur 
              de ces terres ancestrales.
            </p>
            <Button 
              size="lg" 
              className="bg-amber-600 hover:bg-amber-700"
              onClick={() => {
                setCurrentScene("intro");
                setPlayerStats({
                  health: 100,
                  maxHealth: 100,
                  level: 1,
                  experience: 0,
                  skills: ["Chasse de base"]
                });
                setGameLog(["Bienvenue dans The Primal Hunter: L'Écho du Chasseur"]);
              }}
            >
              Rejouer
            </Button>
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 text-white">
      {/* Header avec contrôle audio */}
      <header className="border-b border-gray-700 bg-gray-900/50 backdrop-blur">
        <div className="container py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Zap className="w-6 h-6 text-amber-500" />
            <h1 className="text-xl font-bold">Primal Hunter</h1>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsMusicPlaying(!isMusicPlaying)}
            className="border-gray-700"
          >
            {isMusicPlaying ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </Button>
        </div>
      </header>

      <main className="container py-8">
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Panneau principal du jeu */}
          <div className="lg:col-span-2">
            <Card className="bg-gray-800/50 border-gray-700 backdrop-blur">
              <CardHeader>
                <CardTitle className="text-2xl">{getSceneName(currentScene)}</CardTitle>
                <CardDescription className="text-gray-400">
                  Niveau {playerStats.level} • {playerStats.experience}/100 EXP
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {renderScene()}
              </CardContent>
            </Card>
          </div>

          {/* Panneau latéral - Stats et Journal */}
          <div className="space-y-4">
            {/* Stats du joueur */}
            <Card className="bg-gray-800/50 border-gray-700 backdrop-blur">
              <CardHeader>
                <CardTitle className="text-lg">Statistiques</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">Santé</span>
                    <span className="text-red-400">{playerStats.health}/{playerStats.maxHealth}</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-red-500 h-2 rounded-full transition-all"
                      style={{ width: `${(playerStats.health / playerStats.maxHealth) * 100}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-400">Expérience</span>
                    <span className="text-blue-400">{playerStats.experience}/100</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full transition-all"
                      style={{ width: `${playerStats.experience}%` }}
                    />
                  </div>
                </div>

                <div>
                  <p className="text-sm text-gray-400 mb-2">Compétences</p>
                  <div className="flex flex-wrap gap-2">
                    {playerStats.skills.map((skill, index) => (
                      <Badge key={index} variant="secondary" className="bg-amber-600/20 text-amber-400 border-amber-600/50">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Journal d'événements */}
            <Card className="bg-gray-800/50 border-gray-700 backdrop-blur">
              <CardHeader>
                <CardTitle className="text-lg">Journal</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {gameLog.map((log, index) => (
                    <p key={index} className="text-sm text-gray-400 border-l-2 border-amber-600 pl-2">
                      {log}
                    </p>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <footer className="border-t border-gray-700 bg-gray-900/50 backdrop-blur mt-8">
        <div className="container py-4 text-center text-sm text-gray-500">
          <p>The Primal Hunter: L'Écho du Chasseur • Créé avec ❤️ par Manus AI</p>
        </div>
      </footer>
    </div>
  );
}

