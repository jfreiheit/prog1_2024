# Refactoring

!!! quote "Kent Beck"
    *"Make it work, make it right, make it fast."*

Wenn ein Programm endlich läuft, ist die Versuchung groß, es so zu lassen, wie es ist. Funktionierender Code ist aber nicht automatisch **guter** Code. Häufig ist die erste Lösung lang, unübersichtlich und voller Wiederholungen. Sie *funktioniert* („make it work“), aber sie ist noch nicht *richtig* („make it right“).

*Refactoring* bedeutet, die **innere Struktur** eines Programms zu verbessern, **ohne sein äußeres Verhalten zu ändern**. Nach einem Refactoring macht das Programm also genau dasselbe wie vorher, es gibt dieselben Ausgaben aus und liefert dieselben Rückgabewerte. Aber der Code ist danach leichter zu lesen, leichter zu verstehen und leichter zu ändern.

Für das Refactoring gelten zwei Grundregeln:

1. **Das Verhalten bleibt gleich.** Wir fügen beim Refactoring keine neuen Funktionen hinzu und korrigieren keine Fehler. Wir ändern *nur* die Struktur.
2. **Wir gehen in kleinen Schritten vor.** Nach jedem Schritt prüfen wir, ob das Programm noch genau dasselbe tut. Geht dabei etwas schief, wissen wir sofort, welche Änderung schuld war.

Im Kapitel [Clean Code](cleancode.md) haben wir gesehen, *wie* guter Code aussieht. In diesem Kapitel geht es um den *Weg* dorthin: Wir nehmen ein funktionierendes, aber unschönes Programm und verbessern es Schritt für Schritt.

## Das Beispiel: Rhombus

Als Beispiel verwenden wir [Aufgabe 1 – Rhombus](aufgaben.md#aufgabe-1). Die Methode `printRhombus(int upperHalf, boolean filled)` gibt eine Raute aus Sternen auf die Konsole aus, entweder gefüllt (`filled` ist `true`) oder ungefüllt (`filled` ist `false`). `upperHalf` ist die Höhe einer Hälfte, die Gesamthöhe ist `2 * upperHalf + 1`. Die Anweisungen `printRhombus(5, true);` und `printRhombus(5, false);` erzeugen folgende Ausgaben:

```bash
     *
    ***
   *****
  *******
 *********
***********
 *********
  *******
   *****
    ***
     *
     *
    * *
   *   *
  *     *
 *       *
*         *
 *       *
  *     *
   *   *
    * *
     *
```

!!! warning "Achtung: Lösung von Aufgabe 1"
    Dieses Kapitel enthält mehrere vollständige Lösungen von Aufgabe 1. Wenn Sie die Aufgabe noch selbst lösen möchten, tun Sie das am besten, bevor Sie hier weiterlesen. Anschließend können Sie Ihre eigene Lösung mit den Schritten in diesem Kapitel überarbeiten.

## Das Sicherheitsnetz: Verhalten festhalten

Bevor wir irgendetwas am Code ändern, brauchen wir eine Möglichkeit, zu überprüfen, dass sich das Verhalten **nicht** ändert. Dazu rufen wir `printRhombus()` für mehrere Werte auf, z.B. so:

```java linenums="1"
public static void main(String[] args)
{
	for(int upperHalf = 1; upperHalf <= 5; upperHalf++)
	{
		printRhombus(upperHalf, true);
		printRhombus(upperHalf, false);
	}
}
```

Die Ausgabe dieses Programms speichern wir uns (z.B. in einer Textdatei). Nach **jedem** Refactoring-Schritt führen wir das Programm erneut aus und vergleichen die neue Ausgabe mit der gespeicherten. Sind beide gleich, war der Schritt erfolgreich. Sind sie verschieden, haben wir beim Umbauen einen Fehler gemacht und machen den letzten Schritt rückgängig.

Achten Sie dabei besonders auf die Randfälle, hier also `upperHalf == 1`. In der professionellen Softwareentwicklung übernehmen *automatisierte Tests* diese Aufgabe. Das Prinzip ist aber dasselbe: Erst das Verhalten festhalten, dann umbauen.

## Ausgangspunkt: eine lange Methode

So oder so ähnlich könnte eine erste Lösung von Aufgabe 1 aussehen. Sie ist korrekt: Sie erzeugt genau die geforderte Ausgabe.

```java linenums="1"
public class Rhombus
{
	public static void printRhombus(int upperHalf, boolean filled)
	{
		int height = 2 * upperHalf + 1;
		if(filled == true)
		{
			// obere Haelfte
			for(int i = 0; i < upperHalf; i++)
			{
				for(int j = 0; j < upperHalf - i; j++)
				{
					System.out.print(" ");
				}
				for(int j = 0; j < 2 * i + 1; j++)
				{
					System.out.print("*");
				}
				System.out.println();
			}
			// mittlere Zeile
			for(int j = 0; j < 2 * upperHalf + 1; j++)
			{
				System.out.print("*");
			}
			System.out.println();
			// untere Haelfte
			for(int i = upperHalf - 1; i >= 0; i--)
			{
				for(int j = 0; j < upperHalf - i; j++)
				{
					System.out.print(" ");
				}
				for(int j = 0; j < 2 * i + 1; j++)
				{
					System.out.print("*");
				}
				System.out.println();
			}
		}
		if(filled == false)
		{
			// obere Haelfte
			for(int i = 0; i < upperHalf; i++)
			{
				for(int j = 0; j < upperHalf - i; j++)
				{
					System.out.print(" ");
				}
				for(int j = 0; j < 2 * i + 1; j++)
				{
					boolean border;
					if(j == 0 || j == 2 * i)
					{
						border = true;
					}
					else
					{
						border = false;
					}
					if(border == true)
					{
						System.out.print("*");
					}
					else
					{
						System.out.print(" ");
					}
				}
				System.out.println();
			}
			// mittlere Zeile
			for(int j = 0; j < 2 * upperHalf + 1; j++)
			{
				boolean border;
				if(j == 0 || j == 2 * upperHalf)
				{
					border = true;
				}
				else
				{
					border = false;
				}
				if(border == true)
				{
					System.out.print("*");
				}
				else
				{
					System.out.print(" ");
				}
			}
			System.out.println();
			// untere Haelfte
			for(int i = upperHalf - 1; i >= 0; i--)
			{
				for(int j = 0; j < upperHalf - i; j++)
				{
					System.out.print(" ");
				}
				for(int j = 0; j < 2 * i + 1; j++)
				{
					boolean border;
					if(j == 0 || j == 2 * i)
					{
						border = true;
					}
					else
					{
						border = false;
					}
					if(border == true)
					{
						System.out.print("*");
					}
					else
					{
						System.out.print(" ");
					}
				}
				System.out.println();
			}
		}
	}

	public static void main(String[] args)
	{
		printRhombus(5, true);
		printRhombus(5, false);
	}
}
```

Die Methode `printRhombus()` ist über 122 Zeilen lang. Bevor wir sie verbessern, sammeln wir, was uns an diesem Code stört. Solche Stellen nennt man *Code Smells* („Code, der riecht“): Der Code ist nicht falsch, aber er deutet darauf hin, dass etwas verbessert werden sollte.

1. **Die Methode ist viel zu lang.** Man muss über 122 Zeilen lesen, um zu verstehen, was sie tut. Die Kommentare `// obere Haelfte`, `// mittlere Zeile` und `// untere Haelfte` zeigen, dass die Methode eigentlich aus mehreren Teilen besteht.
2. **Vergleiche mit `true` und `false`** in den Zeilen `6`, `41` und `61`.
3. **Zwei `if`-Anweisungen statt `if`/`else`** (Zeilen `6` und `41`), obwohl immer genau einer der beiden Fälle eintritt.
4. **Umständliche Zuweisung eines Wahrheitswertes** in den Zeilen `52-60`.
5. **Toter Code:** Die Variable `height` in Zeile `5` wird deklariert, aber nie verwendet.
6. **Nichtssagende Namen:** `i` und `j` verraten nicht, was sie zählen.
7. **Viele Wiederholungen:** Die Schleife, die Leerzeichen ausgibt, kommt viermal vor. Die obere und die untere Hälfte sind bis auf den Schleifenkopf identisch. Der Code für die gefüllte und die ungefüllte Raute ist fast gleich.
8. **Unerklärte Berechnungen:** Was bedeuten `upperHalf - i` und `2 * i + 1`?

Wir beseitigen diese Probleme nun nacheinander. Nach jedem Schritt prüfen wir mit unserem Sicherheitsnetz, dass die Ausgabe unverändert bleibt.

## Schritt für Schritt zu besserem Code

### Schritt 1: Vergleiche mit `true` und `false` entfernen

In Zeile `6` steht `if(filled == true)`. Die Variable `filled` ist vom Typ `boolean`, sie ist also selbst schon ein Wahrheitswert. Der Vergleich mit `true` ändert daran nichts:

| `filled` | `filled == true` | `filled == false` | `!filled` |
|:--------:|:----------------:|:-----------------:|:---------:|
| `true`   | `true`           | `false`           | `false`   |
| `false`  | `false`          | `true`            | `true`    |

`filled == true` hat also **immer** denselben Wert wie `filled`, und `filled == false` hat immer denselben Wert wie `!filled`. Die Vergleiche können entfallen:

> `if(b == true)` wird zu `if(b)` und `if(b == false)` wird zu `if(!b)`.

Außerdem stehen in den Zeilen `6` und `41` zwei unabhängige `if`-Anweisungen. Wer den Code liest, muss erst überlegen, ob vielleicht beide Blöcke ausgeführt werden könnten. Da `filled` entweder `true` oder `false` ist, tritt aber immer genau einer der beiden Fälle ein. Das drückt `if`/`else` viel klarer aus:

=== "vorher"
	```java
	if(filled == true)
	{
		// gefuellte Raute
	}
	if(filled == false)
	{
		// ungefuellte Raute
	}
	```

=== "nachher"
	```java
	if(filled)
	{
		// gefuellte Raute
	}
	else
	{
		// ungefuellte Raute
	}
	```

Dasselbe Muster finden wir bei der Variablen `border`. Ihr wird `true` zugewiesen, wenn die Bedingung `true` ist, und `false`, wenn die Bedingung `false` ist. Sie bekommt also einfach **den Wert der Bedingung**:

=== "vorher"
	```java
	boolean border;
	if(j == 0 || j == 2 * i)
	{
		border = true;
	}
	else
	{
		border = false;
	}
	if(border == true)
	```

=== "nachher"
	```java
	boolean border = j == 0 || j == 2 * i;
	if(border)
	```

> `if(bedingung) { x = true; } else { x = false; }` wird zu `x = bedingung;`

Aus neun Zeilen ist eine geworden. Die Ausgabe ist unverändert.

??? example "Vollständiger Code nach Schritt 1: Vergleiche mit true und false"

	```java linenums="1"
	public class Rhombus
	{
		public static void printRhombus(int upperHalf, boolean filled)
		{
			int height = 2 * upperHalf + 1;
			if(filled)
			{
				// obere Haelfte
				for(int i = 0; i < upperHalf; i++)
				{
					for(int j = 0; j < upperHalf - i; j++)
					{
						System.out.print(" ");
					}
					for(int j = 0; j < 2 * i + 1; j++)
					{
						System.out.print("*");
					}
					System.out.println();
				}
				// mittlere Zeile
				for(int j = 0; j < 2 * upperHalf + 1; j++)
				{
					System.out.print("*");
				}
				System.out.println();
				// untere Haelfte
				for(int i = upperHalf - 1; i >= 0; i--)
				{
					for(int j = 0; j < upperHalf - i; j++)
					{
						System.out.print(" ");
					}
					for(int j = 0; j < 2 * i + 1; j++)
					{
						System.out.print("*");
					}
					System.out.println();
				}
			}
			else
			{
				// obere Haelfte
				for(int i = 0; i < upperHalf; i++)
				{
					for(int j = 0; j < upperHalf - i; j++)
					{
						System.out.print(" ");
					}
					for(int j = 0; j < 2 * i + 1; j++)
					{
						boolean border = j == 0 || j == 2 * i;
						if(border)
						{
							System.out.print("*");
						}
						else
						{
							System.out.print(" ");
						}
					}
					System.out.println();
				}
				// mittlere Zeile
				for(int j = 0; j < 2 * upperHalf + 1; j++)
				{
					boolean border = j == 0 || j == 2 * upperHalf;
					if(border)
					{
						System.out.print("*");
					}
					else
					{
						System.out.print(" ");
					}
				}
				System.out.println();
				// untere Haelfte
				for(int i = upperHalf - 1; i >= 0; i--)
				{
					for(int j = 0; j < upperHalf - i; j++)
					{
						System.out.print(" ");
					}
					for(int j = 0; j < 2 * i + 1; j++)
					{
						boolean border = j == 0 || j == 2 * i;
						if(border)
						{
							System.out.print("*");
						}
						else
						{
							System.out.print(" ");
						}
					}
					System.out.println();
				}
			}
		}
	
		public static void main(String[] args)
		{
			printRhombus(5, true);
			printRhombus(5, false);
		}
	}
	```

### Schritt 2: Toten Code entfernen und bessere Namen wählen

Die Variable `height` wird nie verwendet. Eclipse weist mit einer Warnung darauf hin (*The value of the local variable height is not used*). Wir löschen sie. Später werden wir die Gesamthöhe allerdings noch einmal brauchen, dann aber mit einem Zweck.

Außerdem benennen wir die Laufvariablen um: `i` zählt die Zeilen einer Hälfte, wir nennen sie `row`. `j` zählt die Position innerhalb einer Zeile, wir nennen sie `position`. Zum Umbenennen sollten Sie nicht „Suchen und Ersetzen“ verwenden, sondern die Refactoring-Funktion der IDE: In Eclipse markieren Sie den Namen und wählen *Refactor → Rename* (++alt+shift+r++, auf dem Mac ++option+cmd+r++). Eclipse ändert dann genau die richtigen Stellen und nicht etwa auch jedes `i` in einem Kommentar.

??? example "Vollständiger Code nach Schritt 2: Toter Code und bessere Namen"

	```java linenums="1"
	public class Rhombus
	{
		public static void printRhombus(int upperHalf, boolean filled)
		{
			if(filled)
			{
				// obere Haelfte
				for(int row = 0; row < upperHalf; row++)
				{
					for(int position = 0; position < upperHalf - row; position++)
					{
						System.out.print(" ");
					}
					for(int position = 0; position < 2 * row + 1; position++)
					{
						System.out.print("*");
					}
					System.out.println();
				}
				// mittlere Zeile
				for(int position = 0; position < 2 * upperHalf + 1; position++)
				{
					System.out.print("*");
				}
				System.out.println();
				// untere Haelfte
				for(int row = upperHalf - 1; row >= 0; row--)
				{
					for(int position = 0; position < upperHalf - row; position++)
					{
						System.out.print(" ");
					}
					for(int position = 0; position < 2 * row + 1; position++)
					{
						System.out.print("*");
					}
					System.out.println();
				}
			}
			else
			{
				// obere Haelfte
				for(int row = 0; row < upperHalf; row++)
				{
					for(int position = 0; position < upperHalf - row; position++)
					{
						System.out.print(" ");
					}
					for(int position = 0; position < 2 * row + 1; position++)
					{
						boolean border = position == 0 || position == 2 * row;
						if(border)
						{
							System.out.print("*");
						}
						else
						{
							System.out.print(" ");
						}
					}
					System.out.println();
				}
				// mittlere Zeile
				for(int position = 0; position < 2 * upperHalf + 1; position++)
				{
					boolean border = position == 0 || position == 2 * upperHalf;
					if(border)
					{
						System.out.print("*");
					}
					else
					{
						System.out.print(" ");
					}
				}
				System.out.println();
				// untere Haelfte
				for(int row = upperHalf - 1; row >= 0; row--)
				{
					for(int position = 0; position < upperHalf - row; position++)
					{
						System.out.print(" ");
					}
					for(int position = 0; position < 2 * row + 1; position++)
					{
						boolean border = position == 0 || position == 2 * row;
						if(border)
						{
							System.out.print("*");
						}
						else
						{
							System.out.print(" ");
						}
					}
					System.out.println();
				}
			}
		}
	
		public static void main(String[] args)
		{
			printRhombus(5, true);
			printRhombus(5, false);
		}
	}
	```

### Schritt 3: Die lange Methode aufteilen

Jetzt kommen wir zum wichtigsten Refactoring überhaupt: *Extract Method* (Methode extrahieren). Der `if`-Block enthält den gesamten Code für die gefüllte Raute, der `else`-Block den für die ungefüllte. Beide Blöcke verschieben wir in eigene Methoden. Das hatte übrigens auch schon der Tipp in der Aufgabenstellung vorgeschlagen.

```java linenums="1"
	public static void printRhombus(int upperHalf, boolean filled)
	{
		if(filled)
		{
			printRhombusFilled(upperHalf);
		}
		else
		{
			printRhombusUnfilled(upperHalf);
		}
	}
```

`printRhombus()` ist jetzt nur noch elf Zeilen lang und beschreibt, **was** passiert: Je nach `filled` wird eine gefüllte oder eine ungefüllte Raute ausgegeben. **Wie** das geschieht, steht in den beiden neuen Methoden `printRhombusFilled()` und `printRhombusUnfilled()`. Wer nur wissen will, was `printRhombus()` tut, muss diese gar nicht lesen.

In Eclipse markieren Sie dazu die Anweisungen und wählen *Refactor → Extract Method* (++alt+shift+m++, auf dem Mac ++option+cmd+m++).

??? example "Vollständiger Code nach Schritt 3: Lange Methode aufteilen"

	```java linenums="1"
	public class Rhombus
	{
		public static void printRhombus(int upperHalf, boolean filled)
		{
			if(filled)
			{
				printRhombusFilled(upperHalf);
			}
			else
			{
				printRhombusUnfilled(upperHalf);
			}
		}
	
		public static void printRhombusFilled(int upperHalf)
		{
			// obere Haelfte
			for(int row = 0; row < upperHalf; row++)
			{
				for(int position = 0; position < upperHalf - row; position++)
				{
					System.out.print(" ");
				}
				for(int position = 0; position < 2 * row + 1; position++)
				{
					System.out.print("*");
				}
				System.out.println();
			}
			// mittlere Zeile
			for(int position = 0; position < 2 * upperHalf + 1; position++)
			{
				System.out.print("*");
			}
			System.out.println();
			// untere Haelfte
			for(int row = upperHalf - 1; row >= 0; row--)
			{
				for(int position = 0; position < upperHalf - row; position++)
				{
					System.out.print(" ");
				}
				for(int position = 0; position < 2 * row + 1; position++)
				{
					System.out.print("*");
				}
				System.out.println();
			}
		}
	
		public static void printRhombusUnfilled(int upperHalf)
		{
			// obere Haelfte
			for(int row = 0; row < upperHalf; row++)
			{
				for(int position = 0; position < upperHalf - row; position++)
				{
					System.out.print(" ");
				}
				for(int position = 0; position < 2 * row + 1; position++)
				{
					boolean border = position == 0 || position == 2 * row;
					if(border)
					{
						System.out.print("*");
					}
					else
					{
						System.out.print(" ");
					}
				}
				System.out.println();
			}
			// mittlere Zeile
			for(int position = 0; position < 2 * upperHalf + 1; position++)
			{
				boolean border = position == 0 || position == 2 * upperHalf;
				if(border)
				{
					System.out.print("*");
				}
				else
				{
					System.out.print(" ");
				}
			}
			System.out.println();
			// untere Haelfte
			for(int row = upperHalf - 1; row >= 0; row--)
			{
				for(int position = 0; position < upperHalf - row; position++)
				{
					System.out.print(" ");
				}
				for(int position = 0; position < 2 * row + 1; position++)
				{
					boolean border = position == 0 || position == 2 * row;
					if(border)
					{
						System.out.print("*");
					}
					else
					{
						System.out.print(" ");
					}
				}
				System.out.println();
			}
		}
	
		public static void main(String[] args)
		{
			printRhombus(5, true);
			printRhombus(5, false);
		}
	}
	```

### Schritt 4: Wiederholungen beseitigen

In beiden Methoden kommt immer wieder dieselbe Schleife vor:

```java
for(int position = 0; position < anzahl; position++)
{
	System.out.print(" ");	// bzw. "*"
}
```

Nur das Zeichen und die Anzahl unterscheiden sich. Nach dem Prinzip *Don't Repeat Yourself* (siehe [DRY](cleancode.md#dry-dont-repeat-yourself)) schreiben wir dafür **eine** Methode und übergeben Zeichen und Anzahl als Parameter:

```java linenums="1"
public static void printCharacters(char character, int count)
{
	for(int i = 0; i < count; i++)
	{
		System.out.print(character);
	}
}
```

Aus vier Zeilen für eine Schleife wird jetzt ein einziger Methodenaufruf. Die Methode `printRhombusFilled()` schrumpft dadurch von 35 auf 20 Zeilen:

```java linenums="1"
public static void printRhombusFilled(int upperHalf)
{
	// obere Haelfte
	for(int row = 0; row < upperHalf; row++)
	{
		printCharacters(' ', upperHalf - row);
		printCharacters('*', 2 * row + 1);
		System.out.println();
	}
	// mittlere Zeile
	printCharacters('*', 2 * upperHalf + 1);
	System.out.println();
	// untere Haelfte
	for(int row = upperHalf - 1; row >= 0; row--)
	{
		printCharacters(' ', upperHalf - row);
		printCharacters('*', 2 * row + 1);
		System.out.println();
	}
}
```

??? example "Vollständiger Code nach Schritt 4: Wiederholungen beseitigen"

	```java linenums="1"
	public class Rhombus
	{
		public static void printRhombus(int upperHalf, boolean filled)
		{
			if(filled)
			{
				printRhombusFilled(upperHalf);
			}
			else
			{
				printRhombusUnfilled(upperHalf);
			}
		}
	
		public static void printRhombusFilled(int upperHalf)
		{
			// obere Haelfte
			for(int row = 0; row < upperHalf; row++)
			{
				printCharacters(' ', upperHalf - row);
				printCharacters('*', 2 * row + 1);
				System.out.println();
			}
			// mittlere Zeile
			printCharacters('*', 2 * upperHalf + 1);
			System.out.println();
			// untere Haelfte
			for(int row = upperHalf - 1; row >= 0; row--)
			{
				printCharacters(' ', upperHalf - row);
				printCharacters('*', 2 * row + 1);
				System.out.println();
			}
		}
	
		public static void printRhombusUnfilled(int upperHalf)
		{
			// obere Haelfte
			for(int row = 0; row < upperHalf; row++)
			{
				printCharacters(' ', upperHalf - row);
				for(int position = 0; position < 2 * row + 1; position++)
				{
					boolean border = position == 0 || position == 2 * row;
					if(border)
					{
						System.out.print("*");
					}
					else
					{
						System.out.print(" ");
					}
				}
				System.out.println();
			}
			// mittlere Zeile
			for(int position = 0; position < 2 * upperHalf + 1; position++)
			{
				boolean border = position == 0 || position == 2 * upperHalf;
				if(border)
				{
					System.out.print("*");
				}
				else
				{
					System.out.print(" ");
				}
			}
			System.out.println();
			// untere Haelfte
			for(int row = upperHalf - 1; row >= 0; row--)
			{
				printCharacters(' ', upperHalf - row);
				for(int position = 0; position < 2 * row + 1; position++)
				{
					boolean border = position == 0 || position == 2 * row;
					if(border)
					{
						System.out.print("*");
					}
					else
					{
						System.out.print(" ");
					}
				}
				System.out.println();
			}
		}
	
		public static void printCharacters(char character, int count)
		{
			for(int i = 0; i < count; i++)
			{
				System.out.print(character);
			}
		}
	
		public static void main(String[] args)
		{
			printRhombus(5, true);
			printRhombus(5, false);
		}
	}
	```

### Schritt 5: Eine Zeile – eine Methode

Schauen wir uns `printRhombusFilled()` nach Schritt 4 genauer an: Jede Zeile der Raute besteht aus einigen Leerzeichen, einigen Sternen und einem Zeilenumbruch. Das ist eine eigene, klar abgegrenzte Aufgabe, also eine eigene Methode. Wir übergeben ihr die Anzahl der Leerzeichen (`spaces`) und die Anzahl der Sterne (`width`):

```java linenums="1"
public static void printFilledLine(int spaces, int width)
{
	printCharacters(' ', spaces);
	printCharacters('*', width);
	System.out.println();
}
```

Für die ungefüllte Raute schreiben wir entsprechend `printUnfilledLine()`. Dabei lagern wir auch die **Bedingung** in eine eigene Methode aus. Ob an einer Position ein Stern steht, hängt davon ab, ob die Position am **Rand** liegt. Genau so nennen wir die Methode: `isBorder()`. Eine erste Version könnte so aussehen:

```java linenums="1"
public static boolean isBorder(int position, int width)
{
	if(position == 0 || position == width - 1)
	{
		return true;
	}
	else
	{
		return false;
	}
}
```

Das ist dasselbe Muster wie in Schritt 1: Zurückgegeben wird `true`, wenn die Bedingung `true` ist, und `false`, wenn sie `false` ist. Wir können also gleich die Bedingung zurückgeben:

> `if(bedingung) { return true; } else { return false; }` wird zu `return bedingung;`

```java linenums="1"
public static void printUnfilledLine(int spaces, int width)
{
	printCharacters(' ', spaces);
	for(int position = 0; position < width; position++)
	{
		if(isBorder(position, width))
		{
			System.out.print("*");
		}
		else
		{
			System.out.print(" ");
		}
	}
	System.out.println();
}

public static boolean isBorder(int position, int width)
{
	return position == 0 || position == width - 1;
}
```

Beachten Sie zwei Dinge:

- Die Bedingung `if(isBorder(position, width))` liest sich jetzt fast wie ein deutscher Satz: „wenn die Position am Rand liegt“. Die Hilfsvariable `border` ist überflüssig geworden.
- Vorher hieß die Bedingung `position == 2 * row` und in der mittleren Zeile `position == 2 * upperHalf`. In `isBorder()` steht stattdessen `position == width - 1`, also „die letzte Position der Zeile“. Damit funktioniert die Methode für **jede** Zeile, auch für die mittlere.

Die Methoden für die ganze Raute bestehen jetzt nur noch aus Aufrufen:

```java linenums="1"
public static void printRhombusFilled(int upperHalf)
{
	// obere Haelfte
	for(int row = 0; row < upperHalf; row++)
	{
		printFilledLine(upperHalf - row, 2 * row + 1);
	}
	// mittlere Zeile
	printFilledLine(0, 2 * upperHalf + 1);
	// untere Haelfte
	for(int row = upperHalf - 1; row >= 0; row--)
	{
		printFilledLine(upperHalf - row, 2 * row + 1);
	}
}
```

??? example "Vollständiger Code nach Schritt 5: Eine Zeile – eine Methode"

	```java linenums="1"
	public class Rhombus
	{
		public static void printRhombus(int upperHalf, boolean filled)
		{
			if(filled)
			{
				printRhombusFilled(upperHalf);
			}
			else
			{
				printRhombusUnfilled(upperHalf);
			}
		}
	
		public static void printRhombusFilled(int upperHalf)
		{
			// obere Haelfte
			for(int row = 0; row < upperHalf; row++)
			{
				printFilledLine(upperHalf - row, 2 * row + 1);
			}
			// mittlere Zeile
			printFilledLine(0, 2 * upperHalf + 1);
			// untere Haelfte
			for(int row = upperHalf - 1; row >= 0; row--)
			{
				printFilledLine(upperHalf - row, 2 * row + 1);
			}
		}
	
		public static void printRhombusUnfilled(int upperHalf)
		{
			// obere Haelfte
			for(int row = 0; row < upperHalf; row++)
			{
				printUnfilledLine(upperHalf - row, 2 * row + 1);
			}
			// mittlere Zeile
			printUnfilledLine(0, 2 * upperHalf + 1);
			// untere Haelfte
			for(int row = upperHalf - 1; row >= 0; row--)
			{
				printUnfilledLine(upperHalf - row, 2 * row + 1);
			}
		}
	
		public static void printFilledLine(int spaces, int width)
		{
			printCharacters(' ', spaces);
			printCharacters('*', width);
			System.out.println();
		}
	
		public static void printUnfilledLine(int spaces, int width)
		{
			printCharacters(' ', spaces);
			for(int position = 0; position < width; position++)
			{
				if(isBorder(position, width))
				{
					System.out.print("*");
				}
				else
				{
					System.out.print(" ");
				}
			}
			System.out.println();
		}
	
		public static boolean isBorder(int position, int width)
		{
			return position == 0 || position == width - 1;
		}
	
		public static void printCharacters(char character, int count)
		{
			for(int i = 0; i < count; i++)
			{
				System.out.print(character);
			}
		}
	
		public static void main(String[] args)
		{
			printRhombus(5, true);
			printRhombus(5, false);
		}
	}
	```

### Schritt 6: Berechnungen benennen

In `printRhombusFilled()` stehen noch die Ausdrücke `upperHalf - row` und `2 * row + 1`. Was sie bedeuten, muss man sich erst überlegen. Wir geben ihnen Namen, indem wir sie in Methoden auslagern:

```java linenums="1"
public static int numberOfSpaces(int row, int upperHalf)
{
	return upperHalf - row;
}

public static int width(int row)
{
	return 2 * row + 1;
}
```

Jetzt fällt etwas auf: Für die mittlere Zeile rufen wir `printFilledLine(0, 2 * upperHalf + 1)` auf. Setzen wir in unsere beiden neuen Methoden `row = upperHalf` ein, erhalten wir `numberOfSpaces(upperHalf, upperHalf)`, also `0`, und `width(upperHalf)`, also `2 * upperHalf + 1`. Die mittlere Zeile ist also **gar kein Sonderfall**, sondern einfach die letzte Zeile der oberen Hälfte! Wir lassen die obere Schleife deshalb bis `row <= upperHalf` laufen und sparen uns den Extra-Aufruf:

```java linenums="1"
public static void printRhombusFilled(int upperHalf)
{
	// obere Haelfte einschliesslich mittlerer Zeile
	for(int row = 0; row <= upperHalf; row++)
	{
		printFilledLine(numberOfSpaces(row, upperHalf), width(row));
	}
	// untere Haelfte
	for(int row = upperHalf - 1; row >= 0; row--)
	{
		printFilledLine(numberOfSpaces(row, upperHalf), width(row));
	}
}
```

Solche Einsichten sind typisch für das Refactoring: Wenn der Code übersichtlicher wird, erkennt man Zusammenhänge, die vorher im Durcheinander versteckt waren.

??? example "Vollständiger Code nach Schritt 6: Berechnungen benennen"

	```java linenums="1"
	public class Rhombus
	{
		public static void printRhombus(int upperHalf, boolean filled)
		{
			if(filled)
			{
				printRhombusFilled(upperHalf);
			}
			else
			{
				printRhombusUnfilled(upperHalf);
			}
		}
	
		public static void printRhombusFilled(int upperHalf)
		{
			// obere Haelfte einschliesslich mittlerer Zeile
			for(int row = 0; row <= upperHalf; row++)
			{
				printFilledLine(numberOfSpaces(row, upperHalf), width(row));
			}
			// untere Haelfte
			for(int row = upperHalf - 1; row >= 0; row--)
			{
				printFilledLine(numberOfSpaces(row, upperHalf), width(row));
			}
		}
	
		public static void printRhombusUnfilled(int upperHalf)
		{
			// obere Haelfte einschliesslich mittlerer Zeile
			for(int row = 0; row <= upperHalf; row++)
			{
				printUnfilledLine(numberOfSpaces(row, upperHalf), width(row));
			}
			// untere Haelfte
			for(int row = upperHalf - 1; row >= 0; row--)
			{
				printUnfilledLine(numberOfSpaces(row, upperHalf), width(row));
			}
		}
	
		public static int numberOfSpaces(int row, int upperHalf)
		{
			return upperHalf - row;
		}
	
		public static int width(int row)
		{
			return 2 * row + 1;
		}
	
		public static void printFilledLine(int spaces, int width)
		{
			printCharacters(' ', spaces);
			printCharacters('*', width);
			System.out.println();
		}
	
		public static void printUnfilledLine(int spaces, int width)
		{
			printCharacters(' ', spaces);
			for(int position = 0; position < width; position++)
			{
				if(isBorder(position, width))
				{
					System.out.print("*");
				}
				else
				{
					System.out.print(" ");
				}
			}
			System.out.println();
		}
	
		public static boolean isBorder(int position, int width)
		{
			return position == 0 || position == width - 1;
		}
	
		public static void printCharacters(char character, int count)
		{
			for(int i = 0; i < count; i++)
			{
				System.out.print(character);
			}
		}
	
		public static void main(String[] args)
		{
			printRhombus(5, true);
			printRhombus(5, false);
		}
	}
	```

### Schritt 7: Obere und untere Hälfte zusammenführen

Die beiden Schleifen in `printRhombusFilled()` unterscheiden sich nur noch darin, ob `row` hoch- oder runtergezählt wird. Für `upperHalf = 3` durchläuft `row` nacheinander die Werte:

| Zeile `line` | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| `row` | 0 | 1 | 2 | 3 | 2 | 1 | 0 |
| `upperHalf - line` | 3 | 2 | 1 | 0 | -1 | -2 | -3 |

`row` ist also der Abstand der Zeile von der nächstgelegenen Spitze. Den können wir direkt aus der Zeilennummer `line` berechnen: `upperHalf` minus den Abstand von der Mitte, also `upperHalf - Math.abs(upperHalf - line)` (zu `Math.abs()` siehe [Die Klasse Math](hilfsklassen.md#die-klasse-math)). Damit brauchen wir nur noch **eine** Schleife über alle Zeilen. Und jetzt brauchen wir auch die Gesamthöhe `height` wieder, die wir in Schritt 2 gelöscht hatten:

```java linenums="1"
public static void printRhombusFilled(int upperHalf)
{
	int height = 2 * upperHalf + 1;
	for(int line = 0; line < height; line++)
	{
		int row = rowFromTip(line, upperHalf);
		printFilledLine(numberOfSpaces(row, upperHalf), width(row));
	}
}

public static int rowFromTip(int line, int upperHalf)
{
	return upperHalf - Math.abs(upperHalf - line);
}
```

??? example "Vollständiger Code nach Schritt 7: Obere und untere Hälfte zusammenführen"

	```java linenums="1"
	public class Rhombus
	{
		public static void printRhombus(int upperHalf, boolean filled)
		{
			if(filled)
			{
				printRhombusFilled(upperHalf);
			}
			else
			{
				printRhombusUnfilled(upperHalf);
			}
		}
	
		public static void printRhombusFilled(int upperHalf)
		{
			int height = 2 * upperHalf + 1;
			for(int line = 0; line < height; line++)
			{
				int row = rowFromTip(line, upperHalf);
				printFilledLine(numberOfSpaces(row, upperHalf), width(row));
			}
		}
	
		public static void printRhombusUnfilled(int upperHalf)
		{
			int height = 2 * upperHalf + 1;
			for(int line = 0; line < height; line++)
			{
				int row = rowFromTip(line, upperHalf);
				printUnfilledLine(numberOfSpaces(row, upperHalf), width(row));
			}
		}
	
		public static int rowFromTip(int line, int upperHalf)
		{
			return upperHalf - Math.abs(upperHalf - line);
		}
	
		public static int numberOfSpaces(int row, int upperHalf)
		{
			return upperHalf - row;
		}
	
		public static int width(int row)
		{
			return 2 * row + 1;
		}
	
		public static void printFilledLine(int spaces, int width)
		{
			printCharacters(' ', spaces);
			printCharacters('*', width);
			System.out.println();
		}
	
		public static void printUnfilledLine(int spaces, int width)
		{
			printCharacters(' ', spaces);
			for(int position = 0; position < width; position++)
			{
				if(isBorder(position, width))
				{
					System.out.print("*");
				}
				else
				{
					System.out.print(" ");
				}
			}
			System.out.println();
		}
	
		public static boolean isBorder(int position, int width)
		{
			return position == 0 || position == width - 1;
		}
	
		public static void printCharacters(char character, int count)
		{
			for(int i = 0; i < count; i++)
			{
				System.out.print(character);
			}
		}
	
		public static void main(String[] args)
		{
			printRhombus(5, true);
			printRhombus(5, false);
		}
	}
	```

Damit haben wir ein gutes Ergebnis erreicht. Jede Methode ist kurz und hat genau eine Aufgabe, und ihr Name sagt, welche.

### Schritt 8 (optional): Gefüllt und ungefüllt zusammenführen

`printRhombusFilled()` und `printRhombusUnfilled()` unterscheiden sich jetzt nur noch in einem einzigen Methodenaufruf. Man könnte auf die Idee kommen, auch diese beiden Methoden zusammenzuführen. Dann wird `filled` bis in die Methode `printLine()` durchgereicht, und an jeder Position wird entschieden, ob ein Stern ausgegeben wird:

```java linenums="1"
public static boolean isStar(int position, int width, boolean filled)
{
	return filled || isBorder(position, width);
}
```

> Ein Stern wird ausgegeben, wenn die Raute gefüllt ist **oder** die Position am Rand liegt.

??? example "Vollständiger Code nach Schritt 8: Gefüllt und ungefüllt zusammenführen"

	```java linenums="1"
	public class Rhombus
	{
		public static void printRhombus(int upperHalf, boolean filled)
		{
			int height = 2 * upperHalf + 1;
			for(int line = 0; line < height; line++)
			{
				int row = rowFromTip(line, upperHalf);
				printLine(numberOfSpaces(row, upperHalf), width(row), filled);
			}
		}
	
		public static int rowFromTip(int line, int upperHalf)
		{
			return upperHalf - Math.abs(upperHalf - line);
		}
	
		public static int numberOfSpaces(int row, int upperHalf)
		{
			return upperHalf - row;
		}
	
		public static int width(int row)
		{
			return 2 * row + 1;
		}
	
		public static void printLine(int spaces, int width, boolean filled)
		{
			printCharacters(' ', spaces);
			for(int position = 0; position < width; position++)
			{
				if(isStar(position, width, filled))
				{
					System.out.print("*");
				}
				else
				{
					System.out.print(" ");
				}
			}
			System.out.println();
		}
	
		public static boolean isStar(int position, int width, boolean filled)
		{
			return filled || isBorder(position, width);
		}
	
		public static boolean isBorder(int position, int width)
		{
			return position == 0 || position == width - 1;
		}
	
		public static void printCharacters(char character, int count)
		{
			for(int i = 0; i < count; i++)
			{
				System.out.print(character);
			}
		}
	
		public static void main(String[] args)
		{
			printRhombus(5, true);
			printRhombus(5, false);
		}
	}
	```

Ist Version 8 besser als Version 7? Das ist Geschmackssache. Für Version 8 spricht, dass es keine doppelten Methoden mehr gibt. Gegen Version 8 spricht, dass jetzt auch die gefüllte Raute Zeichen für Zeichen mit einer Bedingung ausgegeben wird und dass der Parameter `filled` durch mehrere Methoden gereicht wird. Ein `boolean`-Parameter, der das Verhalten einer Methode umschaltet, gilt selbst oft als *Code Smell*.

!!! info "Wann ist man fertig?"
    Refactoring hat kein natürliches Ende, man kann Code fast immer noch weiter umbauen. Hören Sie auf, wenn der Code gut lesbar ist und jede Methode eine klar benannte Aufgabe hat. Weitere Schritte, die den Code nicht verständlicher machen, sind keine Verbesserung.

## Alle Schritte im Überblick

In der folgenden interaktiven Darstellung können Sie alle Versionen nacheinander durchgehen. Die in einem Schritt geänderten Zeilen sind markiert. Rechts sehen Sie die Ausgabe der jeweiligen Version für verschiedene Werte von `upperHalf`. Die Ausgaben wurden mit dem echten Java-Compiler erzeugt und sind für alle Versionen identisch.

<iframe src="../files/refactoring.html" width="100%" height="1000" style="border:0; display:block;" loading="lazy" title="Interaktiv: Refactoring Schritt für Schritt"></iframe>

| Schritt | Refactoring | Zeilen insgesamt | Methoden (ohne `main`) | längste Methode |
|:-:|---|:-:|:-:|---|
| 0 | Ausgangscode | 131 | 1 | `printRhombus()` mit 122 Zeilen |
| 1 | Vergleiche mit true und false | 107 | 1 | `printRhombus()` mit 98 Zeilen |
| 2 | Toter Code und bessere Namen | 106 | 1 | `printRhombus()` mit 97 Zeilen |
| 3 | Lange Methode aufteilen | 116 | 3 | `printRhombusUnfilled()` mit 59 Zeilen |
| 4 | Wiederholungen beseitigen | 103 | 4 | `printRhombusUnfilled()` mit 53 Zeilen |
| 5 | Eine Zeile – eine Methode | 89 | 7 | `printUnfilledLine()` mit 16 Zeilen |
| 6 | Berechnungen benennen | 95 | 9 | `printUnfilledLine()` mit 16 Zeilen |
| 7 | Obere und untere Hälfte zusammenführen | 92 | 10 | `printUnfilledLine()` mit 16 Zeilen |
| 8 | Gefüllt und ungefüllt zusammenführen | 68 | 8 | `printLine()` mit 16 Zeilen |

Der gesamte Code ist durch die vielen Methodenköpfe nicht unbedingt kürzer geworden. Darum geht es aber auch nicht: Entscheidend ist, dass jede einzelne Methode kurz und verständlich ist.

## Typische Refactorings

Die Refactorings, die wir verwendet haben, haben feste Namen. Unter diesen Namen finden Sie sie auch in Büchern und in den Menüs der Entwicklungsumgebungen:

| Refactoring | Was wird gemacht? | im Beispiel |
|---|---|---|
| *Simplify Boolean Expression* | Vergleiche mit `true`/`false` und unnötige `if`-Anweisungen entfernen | Schritte 1 und 5 |
| *Remove Dead Code* | Nicht verwendeten Code löschen | Schritt 2 |
| *Rename* | Variablen, Methoden oder Klassen sprechend benennen | Schritt 2 |
| *Extract Method* | Zusammengehörige Anweisungen in eine eigene Methode auslagern | Schritte 3, 4 und 5 |
| *Decompose Conditional* | Eine Bedingung in eine Methode mit sprechendem Namen auslagern | Schritt 5 (`isBorder()`) |
| *Consolidate Duplicate Code* | Fast gleiche Codeteile zusammenführen | Schritte 4, 6 und 7 |

Eclipse bietet viele dieser Refactorings im Menü *Refactor* an (auch über das Kontextmenü mit der rechten Maustaste):

| Eclipse | Windows/Linux | macOS |
|---|---|---|
| *Rename* | ++alt+shift+r++ | ++option+cmd+r++ |
| *Extract Method* | ++alt+shift+m++ | ++option+cmd+m++ |
| *Extract Local Variable* | ++alt+shift+l++ | ++option+cmd+l++ |
| *Inline* (Gegenteil von *Extract*) | ++alt+shift+i++ | ++option+cmd+i++ |

## Wann sollte man refactoren?

- **Nachdem etwas funktioniert.** Erst eine korrekte Lösung („make it work“), dann aufräumen („make it right“). Beides gleichzeitig zu versuchen, ist meistens schwieriger.
- **Bevor man etwas erweitert.** Soll ein Programm eine neue Funktion bekommen, lohnt es sich, den Code vorher aufzuräumen. In gut strukturierten Code lässt sich Neues viel leichter einbauen.
- **Wenn man Code nicht auf Anhieb versteht.** Haben Sie lange gebraucht, um eine Stelle zu verstehen, dann sorgen Sie dafür, dass es dem Nächsten (oder Ihnen selbst in drei Wochen) schneller gelingt.
- **Nie gleichzeitig mit einer Fehlerkorrektur oder einer neuen Funktion.** Wenn sich nach einer Änderung das Verhalten ändert, sollte klar sein, ob das gewollt war (neue Funktion) oder nicht (Fehler beim Refactoring).

!!! tip "Die Pfadfinderregel"
    *„Hinterlasse den Code immer ein bisschen sauberer, als du ihn vorgefunden hast.“* Sie müssen nicht ein ganzes Programm auf einmal umbauen. Wenn Sie jedes Mal, wenn Sie eine Stelle bearbeiten, eine Kleinigkeit verbessern, wird der Code mit der Zeit immer besser.

## Übungen

??? note "Übung 1 – Wahrheitswerte vereinfachen"
	Vereinfachen Sie den folgenden Code, ohne sein Verhalten zu ändern. Entfernen Sie alle Vergleiche mit `true` und `false` und alle unnötigen `if`-Anweisungen.

	```java linenums="1"
	public static boolean isEven(int number)
	{
		if(number % 2 == 0)
		{
			return true;
		}
		else
		{
			return false;
		}
	}

	public static void printEvenNumbers(int max)
	{
		for(int number = 1; number <= max; number++)
		{
			if(isEven(number) == true)
			{
				System.out.println(number);
			}
		}
	}

	public static boolean containsZero(int[] numbers)
	{
		boolean found = false;
		int index = 0;
		while(found == false && index < numbers.length)
		{
			if(numbers[index] == 0)
			{
				found = true;
			}
			index++;
		}
		if(found == true)
		{
			return true;
		}
		else
		{
			return false;
		}
	}
	```

??? note "Übung 2 – Eine lange Methode aufteilen"
	Die folgende Methode berechnet für ein Array das Minimum, das Maximum und den Durchschnitt und gibt die Ergebnisse aus. Teilen Sie sie in mehrere kleine Methoden auf. Jede Methode soll genau eine Aufgabe haben und einen sprechenden Namen bekommen. Halten Sie vorher das Verhalten fest (Sicherheitsnetz) und überprüfen Sie nach jedem Schritt, dass sich die Ausgabe nicht ändert.

	```java linenums="1"
	public static void auswerten(int[] a)
	{
		int x = a[0];
		for(int i = 1; i < a.length; i++)
		{
			if(a[i] < x)
			{
				x = a[i];
			}
		}
		int y = a[0];
		for(int i = 1; i < a.length; i++)
		{
			if(a[i] > y)
			{
				y = a[i];
			}
		}
		int s = 0;
		for(int i = 0; i < a.length; i++)
		{
			s = s + a[i];
		}
		double d = (double) s / a.length;
		System.out.println("Minimum      : " + x);
		System.out.println("Maximum      : " + y);
		System.out.println("Durchschnitt : " + d);
	}
	```

??? note "Übung 3 – Die eigene Lösung überarbeiten"
	Nehmen Sie Ihre eigene Lösung von [Aufgabe 3 – Triangle](aufgaben.md#aufgabe-3) (oder einer anderen Aufgabe) und überarbeiten Sie sie mit den Refactorings aus diesem Kapitel:

	1. Schreiben Sie zuerst eine `main()`-Methode, die Ihre Lösung mit mehreren Werten aufruft, und speichern Sie die Ausgabe (Sicherheitsnetz).
	2. Suchen Sie nach *Code Smells*: lange Methoden, Vergleiche mit `true`/`false`, Wiederholungen, unklare Namen, *Magic Numbers*.
	3. Beseitigen Sie diese nacheinander in kleinen Schritten und vergleichen Sie nach jedem Schritt die Ausgabe.

??? note "Übung 4 – Version 7 oder Version 8?"
	Vergleichen Sie Version 7 und Version 8 der Rhombus-Lösung. Welche Version finden Sie besser lesbar? Begründen Sie Ihre Meinung. Überlegen Sie außerdem: Was müssten Sie in beiden Versionen ändern, wenn die ungefüllte Raute statt aus `*` aus `#` bestehen soll?

!!! success "Zusammenfassung"
    *Refactoring* verbessert die Struktur eines Programms, ohne sein Verhalten zu ändern. Die wichtigsten Punkte:

    - Erst das **Verhalten festhalten** (Sicherheitsnetz), dann in **kleinen Schritten** umbauen und nach jedem Schritt prüfen.
    - `if(b == true)` wird zu `if(b)`, `if(b == false)` wird zu `if(!b)`.
    - `if(bedingung) { return true; } else { return false; }` wird zu `return bedingung;`.
    - Lange Methoden werden in kleine Methoden mit **sprechenden Namen** zerlegt (*Extract Method*).
    - **Bedingungen** und **Berechnungen** bekommen eigene Methoden, deren Namen sagen, was sie bedeuten.
    - **Wiederholungen** werden in einer Methode zusammengefasst (*DRY*).
    - Refactoring und neue Funktionen werden **nie gleichzeitig** gemacht.
