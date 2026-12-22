# Debugging mit Eclipse

Kaum ein Programm funktioniert auf Anhieb. Fehler in Programmen nennt man *Bugs* (englisch für Käfer, Wanze), und das Suchen und Beheben dieser Fehler heißt *Debugging*. Der Begriff ist älter als der Computer, wurde aber durch eine Anekdote berühmt: 1947 fanden Techniker im Rechner *Harvard Mark II* eine Motte, die einen Fehler verursacht hatte, und klebten sie mit dem Vermerk „First actual case of bug being found“ in das Logbuch.

Debugging gehört ganz selbstverständlich zum Programmieren dazu. Auch erfahrene Programmiererinnen und Programmierer verbringen einen großen Teil ihrer Zeit damit. Der Unterschied zu Anfängerinnen und Anfängern liegt nicht darin, dass sie keine Fehler machen, sondern darin, dass sie Fehler **systematisch** suchen. Das wichtigste Werkzeug dafür ist der *Debugger*, mit dem man ein Programm Anweisung für Anweisung ausführen und dabei in das Programm „hineinschauen“ kann.

## Drei Arten von Fehlern

| Fehlerart | Wann bemerkt man ihn? | Woran erkennt man ihn? | Beispiel |
|-----------|-----------------------|------------------------|----------|
| **Syntaxfehler** (Compilerfehler) | beim Übersetzen | Eclipse unterstreicht die Stelle rot, das Programm lässt sich nicht starten | fehlendes Semikolon, falsch geschriebener Variablenname |
| **Laufzeitfehler** | während der Ausführung | das Programm bricht mit einer *Exception* ab | Zugriff auf `null`, Arrayindex außerhalb der Grenzen, Division durch `0` |
| **Logische Fehler** | (vielleicht) beim Testen | das Programm läuft, liefert aber ein falsches Ergebnis | falsche Bedingung, falsche Formel, Schleife läuft einmal zu oft |

Syntaxfehler sind die harmlosesten: Der Compiler findet sie für uns und sagt meistens recht genau, was falsch ist. Laufzeitfehler sind schon schwieriger, aber immerhin bemerkt man sie, und Java sagt uns, *wo* das Programm abgebrochen ist. Am tückischsten sind logische Fehler: Das Programm läuft ohne Fehlermeldung durch, und man merkt den Fehler nur, wenn man das Ergebnis mit dem erwarteten Ergebnis vergleicht. Für Laufzeitfehler und für logische Fehler ist der Debugger das Werkzeug der Wahl.

### `println`-Debugging oder Debugger?

Die einfachste Art, in ein Programm hineinzuschauen, kennen Sie bereits: Man baut zusätzliche `System.out.println()`-Anweisungen ein, die Zwischenwerte ausgeben. Im Kapitel [Sortieren von Arrays](sortieren.md) haben wir das zum Beispiel mit den Methoden `bubblesortDebug()` und `selectionsortDebug()` gemacht. Das ist nicht verboten und manchmal ganz praktisch. Es hat aber Nachteile:

- Man muss **vorher wissen**, welche Werte interessant sind. Fehlt eine Ausgabe, muss man das Programm ändern und neu starten.
- Die zusätzlichen Anweisungen **verändern das Programm** und müssen später wieder entfernt werden (und eine vergessene Ausgabe findet sich dann im fertigen Programm wieder).
- Bei Schleifen mit vielen Durchläufen wird die Ausgabe schnell **unübersichtlich**.

Mit dem Debugger muss das Programm nicht verändert werden. Man hält es an einer beliebigen Stelle an und kann sich dann **alle** Variablen, Objekte und Arrays ansehen, Schritt für Schritt weitergehen, in Methoden hineinspringen und sogar Ausdrücke auswerten.

## Das Beispiel: Kurs und Studierende

In diesem Kapitel verwenden wir ein zusammenhängendes Beispiel mit zwei Klassen. Ein Objekt der Klasse `Student` speichert den Namen und die Noten eines Studierenden in einem Array. Ein Objekt der Klasse `Kurs` speichert die Teilnehmenden eines Kurses in einem Array vom Typ `Student[]`. Beide Arrays werden mit einer maximalen Länge erzeugt. Die Objektvariablen `anzahlNoten` und `anzahl` merken sich, wie viele Einträge tatsächlich belegt sind (siehe [Einfügen in ein unsortiertes Array](arrays.md#einfugen-in-ein-unsortiertes-array)).

Wir verwenden die Notenskala deutscher Hochschulen: `1.0` ist die beste Note, bis einschließlich `4.0` ist eine Prüfung bestanden, `5.0` bedeutet „nicht bestanden“. Ein Student hat bestanden, wenn keine seiner Noten schlechter als `4.0` ist. Der „beste Student“ ist der mit dem kleinsten Durchschnitt.

In dem Programm stecken **vier Fehler**. Lesen Sie den Code ruhig zunächst einmal durch. Vielleicht entdecken Sie den einen oder anderen Fehler schon beim Lesen. Wir werden die Fehler aber nicht durch scharfes Hinsehen finden, sondern mit dem Debugger. Die Zeilennummern brauchen wir später.

=== "Student.java"
    ```java linenums="1"
    public class Student
    {
    	private String name;
    	private double[] noten;
    	private int anzahlNoten;

    	public Student(String name, int maxNoten)
    	{
    		this.name = name;
    		this.noten = new double[maxNoten];
    		this.anzahlNoten = 0;
    	}

    	public String getName()
    	{
    		return this.name;
    	}

    	public void addNote(double note)
    	{
    		this.noten[this.anzahlNoten] = note;
    		this.anzahlNoten++;
    	}

    	public double durchschnitt()
    	{
    		double summe = 0.0;
    		for(int i = 0; i < this.anzahlNoten; i++)
    		{
    			summe = summe + this.noten[i];
    		}
    		return summe / this.noten.length;
    	}

    	public boolean hatBestanden()
    	{
    		for(int i = 0; i < this.anzahlNoten; i++)
    		{
    			if(this.noten[i] >= 4.0)
    			{
    				return false;
    			}
    		}
    		return true;
    	}

    	@Override
    	public String toString()
    	{
    		return this.name + " (Durchschnitt " + this.durchschnitt() + ")";
    	}
    }
    ```

=== "Kurs.java"
    ```java linenums="1"
    public class Kurs
    {
    	private Student[] teilnehmer;
    	private int anzahl;

    	public Kurs(int maxTeilnehmer)
    	{
    		this.teilnehmer = new Student[maxTeilnehmer];
    		this.anzahl = 0;
    	}

    	public void aufnehmen(Student student)
    	{
    		this.teilnehmer[this.anzahl] = student;
    		this.anzahl++;
    	}

    	public int getAnzahl()
    	{
    		return this.anzahl;
    	}

    	public Student besterStudent()
    	{
    		Student bester = this.teilnehmer[0];
    		for(int i = 1; i < this.teilnehmer.length; i++)
    		{
    			if(this.teilnehmer[i].durchschnitt() < bester.durchschnitt())
    			{
    				bester = this.teilnehmer[i];
    			}
    		}
    		return bester;
    	}

    	public int anzahlBestanden()
    	{
    		int zaehler = 0;
    		for(int i = 0; i < this.anzahl; i++)
    		{
    			if(this.teilnehmer[i].hatBestanden())
    			{
    				zaehler++;
    			}
    		}
    		return zaehler;
    	}

    	public Student suchen(String name)
    	{
    		for(int i = 0; i < this.anzahl; i++)
    		{
    			if(this.teilnehmer[i].getName() == name)
    			{
    				return this.teilnehmer[i];
    			}
    		}
    		return null;
    	}
    }
    ```

=== "Testklasse.java"
    ```java linenums="1"
    import java.util.Scanner;

    public class Testklasse
    {
    	public static void main(String[] args)
    	{
    		Kurs prog1 = new Kurs(5);

    		Student maria = new Student("Maria", 4);
    		maria.addNote(1.0);
    		maria.addNote(2.0);
    		maria.addNote(1.5);
    		prog1.aufnehmen(maria);

    		Student max = new Student("Max", 4);
    		max.addNote(2.0);
    		max.addNote(4.0);
    		max.addNote(3.0);
    		prog1.aufnehmen(max);

    		Student anna = new Student("Anna", 4);
    		anna.addNote(1.0);
    		anna.addNote(5.0);
    		anna.addNote(3.0);
    		prog1.aufnehmen(anna);

    		Student tim = new Student("Tim", 4);
    		tim.addNote(2.0);
    		tim.addNote(2.0);
    		prog1.aufnehmen(tim);

    		System.out.println(maria);
    		System.out.println(max);
    		System.out.println(anna);
    		System.out.println(tim);

    		System.out.println("Bester Student : " + prog1.besterStudent());
    		System.out.println("Bestanden      : " + prog1.anzahlBestanden() + " von " + prog1.getAnzahl());

    		Scanner sc = new Scanner(System.in);
    		System.out.print("Name suchen    : ");
    		String gesucht = sc.next();
    		Student gefunden = prog1.suchen(gesucht);
    		if(gefunden == null)
    		{
    			System.out.println("Nicht gefunden: " + gesucht);
    		}
    		else
    		{
    			System.out.println("Gefunden       : " + gefunden);
    		}
    	}
    }
    ```

Am Ende fragt das Programm nach einem Namen und sucht den entsprechenden Studenten im Kurs. Wir geben dort immer `Anna` ein. Wir erwarten folgende Ausgabe (die Durchschnitte haben wir mit Papier und Bleistift ausgerechnet):

```bash
Maria (Durchschnitt 1.5)
Max (Durchschnitt 3.0)
Anna (Durchschnitt 3.0)
Tim (Durchschnitt 2.0)
Bester Student : Maria (Durchschnitt 1.5)
Bestanden      : 3 von 4
Name suchen    : Anna
Gefunden       : Anna (Durchschnitt 3.0)
```

Tatsächlich erhalten wir aber:

```bash
Maria (Durchschnitt 1.125)
Max (Durchschnitt 2.25)
Anna (Durchschnitt 2.25)
Tim (Durchschnitt 1.0)
Exception in thread "main" java.lang.NullPointerException: Cannot invoke "Student.durchschnitt()" because "this.teilnehmer[i]" is null
	at Kurs.besterStudent(Kurs.java:28)
	at Testklasse.main(Testklasse.java:37)
```

Schon die erste Zeile ist falsch, und dann stürzt das Programm auch noch ab. Bevor wir uns die Fehler einzeln vornehmen, lernen wir den Debugger von Eclipse kennen.

## Der Debugger in Eclipse

### Breakpoints setzen

Ein *Breakpoint* (Haltepunkt) ist eine Markierung an einer Zeile, an der das Programm anhalten soll. Sie setzen einen Breakpoint, indem Sie im Editor **doppelt auf den grauen Rand links neben der Zeilennummer** klicken. Es erscheint ein kleiner blauer Punkt. Ein weiterer Doppelklick entfernt den Breakpoint wieder. Alternativ setzen Sie den Cursor in die Zeile und wählen *Run → Toggle Breakpoint* (++ctrl+shift+b++, auf dem Mac ++cmd+shift+b++).

Breakpoints können Sie nur an Zeilen setzen, die eine Anweisung enthalten. Das Programm hält **vor** der Ausführung dieser Zeile an, die Zeile ist also noch nicht ausgeführt.

### Das Programm im Debug-Modus starten

Ein normaler Start mit *Run* ignoriert alle Breakpoints. Damit das Programm an den Breakpoints anhält, müssen Sie es im **Debug-Modus** starten: entweder über das Käfer-Symbol in der Werkzeugleiste (neben dem grünen Run-Symbol), über *Run → Debug As → Java Application* oder mit der rechten Maustaste auf die Klasse und *Debug As → Java Application*.

Erreicht das Programm einen Breakpoint, fragt Eclipse beim ersten Mal, ob es in die **Debug-Perspektive** wechseln soll. Bestätigen Sie mit *Switch* (und setzen Sie gerne das Häkchen bei *Remember my decision*). Eine Perspektive ist eine Anordnung von Fenstern (Eclipse nennt sie *Views*). Mit den Schaltflächen oben rechts in Eclipse wechseln Sie zwischen der Java-Perspektive (zum Programmieren) und der Debug-Perspektive hin und her.

### Die wichtigsten Fenster der Debug-Perspektive

| View | Was zeigt sie? |
|------|----------------|
| **Debug** | den **Aufrufstack**: oben die Methode, in der das Programm gerade angehalten ist, darunter die Methode, die diese aufgerufen hat, usw. bis hinunter zu `main()`. Ein Klick auf einen Eintrag zeigt die Stelle und die Variablen dieser Methode an (vergleiche [Methodenstack](methodenstack.md)). |
| **Editor** | den Quelltext. Die Zeile, die als Nächstes ausgeführt wird, ist grün hinterlegt und mit einem Pfeil markiert. |
| **Variables** | alle lokalen Variablen und Parameter der ausgewählten Methode, bei Objektmethoden auch `this`. Objekte und Arrays lassen sich mit dem kleinen Pfeil aufklappen. Werte, die sich durch den letzten Schritt geändert haben, sind gelb hinterlegt. |
| **Breakpoints** | eine Liste aller Breakpoints. Hier können Sie Breakpoints vorübergehend deaktivieren (Häkchen entfernen), löschen oder mit Bedingungen versehen. |
| **Expressions** | selbst eingegebene Ausdrücke (z.B. `i < this.anzahl` oder `this.noten[i]`), die bei jedem Halt neu ausgewertet werden. Falls die View fehlt: *Window → Show View → Expressions*. |
| **Console** | die Ein- und Ausgabe des Programms wie beim normalen Start. |

### Das Programm schrittweise ausführen

Hält das Programm an, steuern Sie die weitere Ausführung mit den Schaltflächen in der Werkzeugleiste oder mit den Funktionstasten:

| Schaltfläche | Taste | Wirkung |
|--------------|-------|---------|
| *Resume* | ++f8++ | Das Programm läuft weiter bis zum nächsten Breakpoint (oder bis zum Ende). |
| *Step Into* | ++f5++ | Führt die aktuelle Zeile aus. Wird in der Zeile eine eigene Methode aufgerufen, springt der Debugger **in** diese Methode hinein und hält in ihrer ersten Zeile an. |
| *Step Over* | ++f6++ | Führt die aktuelle Zeile **komplett** aus, inklusive aller Methodenaufrufe, und hält in der nächsten Zeile an. |
| *Step Return* | ++f7++ | Führt die aktuelle Methode bis zu ihrem Ende aus und hält in der aufrufenden Methode wieder an. |
| *Terminate* | ++ctrl+f2++ (Mac: ++cmd+f2++) | Beendet das Programm sofort. |

Auf vielen Laptops (insbesondere auf dem Mac) sind die Funktionstasten mit Sonderfunktionen wie Lautstärke oder Helligkeit belegt. Dann müssen Sie zusätzlich die ++fn++-Taste drücken (also z.B. ++fn+f6++) oder einfach die Schaltflächen verwenden.

!!! tip "Step Into oder Step Over?"
    Als Faustregel gilt: Mit *Step Over* (++f6++) bewegt man sich durch die Methode, die man gerade untersucht. Mit *Step Into* (++f5++) steigt man nur dann in einen Methodenaufruf hinab, wenn man vermutet, dass der Fehler in dieser Methode steckt. Und ist man versehentlich in eine uninteressante Methode hineingeraten, kommt man mit *Step Return* (++f7++) schnell wieder heraus. In Methoden der Java-Bibliothek (z.B. `println()`) springt *Step Into* normalerweise nicht hinein, weil Eclipse diese über sogenannte *Step Filters* überspringt.

### Der Debugger-Simulator

Für die folgenden Abschnitte gibt es einen **Debugger-Simulator**, der die wichtigsten Fenster der Debug-Perspektive nachbildet. Sie können dort Breakpoints setzen (Klick auf die Zeilennummer), Bedingungen eintragen, mit *Resume*, *Step Into*, *Step Over* und *Step Return* durch das Programm gehen, Objekte und Arrays aufklappen und eigene Ausdrücke auswerten lassen. Die Ausführung ist nicht nachgespielt: Sie wurde in einer echten Java-VM über dieselbe Debug-Schnittstelle aufgezeichnet, die auch Eclipse verwendet. Die Werte und die Reihenfolge der Schritte sind also genau so, wie Sie sie in Eclipse sehen würden. Probieren Sie trotzdem alles auch in Eclipse aus. Nur so lernen Sie den Debugger wirklich kennen.

## Fehler 1: Das Programm stürzt ab

### Den Stack Trace lesen

Bei einem Laufzeitfehler gibt Java eine Fehlermeldung auf die Konsole aus, den sogenannten *Stack Trace*:

```bash
Exception in thread "main" java.lang.NullPointerException: Cannot invoke "Student.durchschnitt()" because "this.teilnehmer[i]" is null
	at Kurs.besterStudent(Kurs.java:28)
	at Testklasse.main(Testklasse.java:37)
```

Ein Stack Trace sieht zunächst abschreckend aus, enthält aber genau die Informationen, die wir brauchen. Man liest ihn **von oben nach unten**:

1. **Die Art des Fehlers:** `java.lang.NullPointerException`. Es wurde versucht, über eine Referenz auf ein Objekt zuzugreifen, die `null` ist (siehe [Der `null`-Wert](methodenstack.md#der-null-wert)).
2. **Die Fehlermeldung:** Seit Java 14 erklärt die Meldung sogar genau, was schiefgegangen ist: Die Methode `durchschnitt()` konnte nicht aufgerufen werden, weil `this.teilnehmer[i]` den Wert `null` hat.
3. **Die Stelle des Fehlers:** Die erste `at`-Zeile nennt Klasse, Methode, Datei und Zeilennummer, an der die Exception aufgetreten ist: in der Methode `besterStudent()` der Klasse `Kurs`, Zeile 28.
4. **Der Weg dorthin:** Jede weitere `at`-Zeile nennt die Methode, von der die darüberstehende aufgerufen wurde. `besterStudent()` wurde von `main()` in Zeile 37 der `Testklasse` aufgerufen. Der Stack Trace ist also nichts anderes als ein Abbild des Aufrufstacks im Moment des Absturzes.

In der Eclipse-Konsole sind die Angaben in Klammern Links: Ein Klick auf `Kurs.java:28` öffnet die Datei an genau dieser Zeile.

!!! tip "Lange Stack Traces"
    Tritt der Fehler in einer Methode der Java-Bibliothek auf, stehen oben im Stack Trace oft viele Zeilen mit Klassen wie `java.base/java.lang.String`. Diese können Sie überspringen: Suchen Sie die **erste Zeile, die eine Ihrer eigenen Klassen nennt**. Dort ist (fast immer) die Stelle, an der Sie die Bibliothek falsch verwendet haben. Ein Beispiel dafür finden Sie in Übung 3.

### Mit dem Debugger nachsehen

Der Stack Trace sagt uns, **wo** der Fehler aufgetreten ist und **dass** `this.teilnehmer[i]` dort `null` ist, aber nicht, **warum**. Dazu schauen wir uns den Zustand des Programms im Moment des Absturzes an. Dafür brauchen wir nicht einmal einen Breakpoint: Eclipse hält beim Debuggen standardmäßig an, wenn eine Exception auftritt, die nicht abgefangen wird (*Window → Preferences → Java → Debug → Suspend execution on uncaught exceptions*). Wir starten das Programm also einfach mit *Debug As → Java Application*.

Das Programm hält in Zeile 28 der Klasse `Kurs` an. In der View *Variables* sehen wir:

- `i` hat den Wert `4`,
- `this.anzahl` hat den Wert `4`, es gibt also vier Teilnehmende mit den Indizes `0` bis `3`,
- das Array `this.teilnehmer` hat aber die Länge `5` (so wurde der Kurs in der `Testklasse` mit `new Kurs(5)` erzeugt). Klappen wir es auf, sehen wir, dass `teilnehmer[4]` den Wert `null` hat.

Die Schleife läuft also einmal zu oft: Sie läuft bis zur **Länge des Arrays** und nicht bis zur **Anzahl der belegten Plätze**. Probieren Sie es im Simulator aus:

<iframe src="../files/debugger.html#1" width="100%" height="1250" style="border:0; display:block;" loading="lazy" title="Interaktiv: Debugger-Simulator, Fehler 1"></iframe>

Die Korrektur ist einfach. In der Schleife in `besterStudent()` muss `this.anzahl` statt `this.teilnehmer.length` stehen, genau wie in den anderen Schleifen der Klasse `Kurs`:

```java
for(int i = 1; i < this.anzahl; i++)
```

!!! note "Eine Exception gezielt abfangen: Java Exception Breakpoint"
    Manchmal wird eine Exception abgefangen und das Programm läuft weiter, oder man möchte bei **jeder** Exception eines bestimmten Typs anhalten. Dafür gibt es in der View *Breakpoints* die Schaltfläche **J!** (*Add Java Exception Breakpoint*, auch über *Run → Add Java Exception Breakpoint…*). Dort geben Sie den Namen der Exception ein, z.B. `NullPointerException`. Der Debugger hält dann an jeder Stelle an, an der diese Exception ausgelöst wird.

## Fehler 2: Der Durchschnitt ist falsch

Nach der ersten Korrektur stürzt das Programm nicht mehr ab, die Ausgabe ist aber immer noch falsch:

```bash
Maria (Durchschnitt 1.125)
Max (Durchschnitt 2.25)
Anna (Durchschnitt 2.25)
Tim (Durchschnitt 1.0)
Bester Student : Tim (Durchschnitt 1.0)
Bestanden      : 2 von 4
Name suchen    : Anna
Nicht gefunden: Anna
```

Maria hat die Noten `1.0`, `2.0` und `1.5`. Ihr Durchschnitt müsste `4.5 / 3 = 1.5` sein, ausgegeben wird aber `1.125`. Auch die anderen Durchschnitte sind zu klein. Das ist ein typischer **logischer Fehler**: keine Exception, kein Hinweis, nur ein falsches Ergebnis.

Beim Debuggen gehen wir immer gleich vor: Wir stellen eine **Vermutung** (Hypothese) auf, wo der Fehler stecken könnte, setzen dort einen Breakpoint und überprüfen die Vermutung. Hier liegt die Vermutung nahe: Der Fehler steckt in der Methode `durchschnitt()`.

### Mit Step Into zur verdächtigen Methode

Wir könnten direkt in `durchschnitt()` einen Breakpoint setzen. Wir nehmen aber einmal den Weg über *Step Into*, um zu sehen, wie man einem Methodenaufruf folgt. Wir setzen einen Breakpoint in Zeile 32 der `Testklasse` (`System.out.println(maria);`) und starten den Debugger.

- Ein *Step Over* (++f6++) würde die ganze Zeile ausführen. Die Ausgabe `Maria (Durchschnitt 1.125)` erschiene in der Konsole, und der Debugger hielte in der nächsten Zeile an.
- Ein *Step Into* (++f5++) springt dagegen in die Methode `toString()` von `Student`, denn `println()` ruft für das Objekt `maria` (über `String.valueOf()`) die Methode `toString()` auf. Die Methoden der Java-Bibliothek werden dabei übersprungen.
- In `toString()` wird `durchschnitt()` aufgerufen. Ein weiteres *Step Into* (++f5++) bringt uns in die erste Zeile von `durchschnitt()`. In der View *Debug* sehen wir jetzt drei Einträge: `durchschnitt()`, darunter `toString()` und ganz unten `main()`.

Jetzt gehen wir mit *Step Over* (++f6++) durch die Schleife und beobachten in der View *Variables*, wie sich `summe` und `i` verändern (geänderte Werte werden gelb hinterlegt). Die Summe stimmt: `1.0`, dann `3.0`, dann `4.5`. Und nach drei Durchläufen ist die Schleife zu Ende, so wie es sein soll.

### Die Ursache finden

In der Zeile `return summe / this.noten.length;` (Zeile 32 von `Student`) schauen wir genauer hin. Klappen wir in der View *Variables* `this` auf, sehen wir:

- `anzahlNoten` hat den Wert `3`,
- das Array `noten` hat aber die Länge `4`, und wenn wir es aufklappen, sehen wir die Werte `1.0`, `2.0`, `1.5` und `0.0`.

Die Summe wird also durch `4` geteilt und nicht durch `3`: `4.5 / 4 = 1.125`. Im Simulator steht der Breakpoint bereits auf dieser Zeile. Tragen Sie in der View *Expressions* zum Vergleich die Ausdrücke `summe / this.anzahlNoten` und `this.noten.length` ein. Mit *Step Return* (++f7++) kehren Sie zu `toString()` zurück, mit einem weiteren *Step Return* zu `main()`:

<iframe src="../files/debugger.html#2" width="100%" height="1250" style="border:0; display:block;" loading="lazy" title="Interaktiv: Debugger-Simulator, Fehler 2"></iframe>

Es ist derselbe Denkfehler wie bei Fehler 1: Ein Array, das nur teilweise belegt ist, darf nicht über seine Länge verarbeitet werden, sondern nur über die Anzahl der belegten Plätze. Wir korrigieren:

```java
return summe / this.anzahlNoten;
```

!!! tip "Folgefehler"
    In der fehlerhaften Ausgabe wurde Tim als bester Student ausgegeben, nach der Korrektur ist es Maria. Die Methode `besterStudent()` war also gar nicht fehlerhaft, sie hat nur mit falschen Durchschnitten gerechnet. Solche *Folgefehler* sind häufig. Deshalb lohnt es sich, Fehler **einzeln** zu korrigieren und nach jeder Korrektur neu zu testen.

## Fehler 3: Die Anzahl der bestandenen Prüfungen ist falsch

Die Ausgabe sieht jetzt schon fast richtig aus:

```bash
Maria (Durchschnitt 1.5)
Max (Durchschnitt 3.0)
Anna (Durchschnitt 3.0)
Tim (Durchschnitt 2.0)
Bester Student : Maria (Durchschnitt 1.5)
Bestanden      : 2 von 4
Name suchen    : Anna
Nicht gefunden: Anna
```

Es müssten aber 3 von 4 bestanden haben: Nur Anna hat eine `5.0`. Max hat eine `4.0` und damit gerade noch bestanden. Unsere Vermutung: `hatBestanden()` liefert für Max das falsche Ergebnis.

### Bedingte Breakpoints

Setzen wir einen Breakpoint in die Zeile `if(this.noten[i] >= 4.0)` (Zeile 39 von `Student`), hält das Programm sehr oft an: für jede Note jedes Studenten, und dazu noch bei jeder Ausgabe. Uns interessiert aber nur Max. Hier hilft ein **bedingter Breakpoint** (*Conditional Breakpoint*):

1. Klicken Sie mit der rechten Maustaste auf den Breakpoint (den blauen Punkt) und wählen Sie *Breakpoint Properties…*. Alternativ wählen Sie den Breakpoint in der View *Breakpoints* aus.
2. Setzen Sie das Häkchen bei **Conditional** und tragen Sie die Bedingung ein: `this.name.equals("Max")`. Die Option *Suspend when 'true'* bleibt ausgewählt.

Die Bedingung ist ein ganz normaler boolescher Java-Ausdruck, in dem Sie alle Variablen verwenden dürfen, die an dieser Stelle sichtbar sind. Der Debugger hält jetzt nur noch an, wenn die Bedingung `true` ergibt. Das Symbol des Breakpoints bekommt ein kleines Fragezeichen.

Im Simulator ist dieser bedingte Breakpoint bereits gesetzt, und in der View *Expressions* stehen die Ausdrücke `this.noten[i]` und `this.noten[i] >= 4.0`. Gehen Sie mit *Resume* (++f8++) von Note zu Note:

<iframe src="../files/debugger.html#3" width="100%" height="1250" style="border:0; display:block;" loading="lazy" title="Interaktiv: Debugger-Simulator, Fehler 3"></iframe>

Bei der zweiten Note von Max ist `this.noten[i]` gleich `4.0`, und der Ausdruck `this.noten[i] >= 4.0` ergibt `true`. Ein *Step Over* (++f6++) zeigt, dass das Programm in die Zeile `return false;` springt. Die Note `4.0` wird also als „nicht bestanden“ gewertet. Die Bedingung muss lauten:

```java
if(this.noten[i] > 4.0)
```

Solche Fehler an der Grenze eines Bereichs (`>` statt `>=`, `<` statt `<=`) nennt man auch *Off-by-one-Fehler*. Die Fehler 1 und 2 gehören übrigens auch in diese Familie.

!!! note "Weitere Möglichkeiten in den Breakpoint Properties"
    - **Hit count:** Der Debugger hält erst beim n-ten Erreichen des Breakpoints an. Das ist praktisch, wenn ein Fehler erst im 500. Schleifendurchlauf auftritt.
    - **Suspend when value changes:** Statt bei `true` hält der Debugger an, wenn sich der Wert des Ausdrucks ändert.
    - **Werte ändern:** In der View *Variables* können Sie den Wert einer Variablen durch einen Klick auf den Wert ändern, z.B. eine Note von `4.0` auf `3.9`. So lässt sich eine Vermutung überprüfen, ohne das Programm zu ändern und neu zu starten.

## Fehler 4: Der Student wird nicht gefunden

```bash
Maria (Durchschnitt 1.5)
Max (Durchschnitt 3.0)
Anna (Durchschnitt 3.0)
Tim (Durchschnitt 2.0)
Bester Student : Maria (Durchschnitt 1.5)
Bestanden      : 3 von 4
Name suchen    : Anna
Nicht gefunden: Anna
```

Jetzt stimmt alles bis auf die letzte Zeile: Anna ist im Kurs, wird aber nicht gefunden. Die Vermutung: Der Vergleich in `suchen()` ist fehlerhaft. Wir setzen einen Breakpoint auf die Zeile `if(this.teilnehmer[i].getName() == name)` (Zeile 53 von `Kurs`), starten den Debugger und geben in der Konsole `Anna` ein.

### Ausdrücke auswerten: Expressions, Inspect und Display

Um zu verstehen, warum die Bedingung nie `true` wird, werten wir Teile davon aus. Dafür gibt es in Eclipse mehrere Möglichkeiten:

- **Expressions:** In der View *Expressions* klicken Sie auf *Add new expression* und tragen einen Ausdruck ein. Er wird bei jedem Halt neu ausgewertet. Alternativ markieren Sie einen Ausdruck im Editor und wählen mit der rechten Maustaste *Watch*.
- **Inspect:** Markieren Sie einen Ausdruck im Editor, z.B. `this.teilnehmer[i].getName()`, und drücken Sie ++ctrl+shift+i++ (Mac: ++cmd+shift+i++). Das Ergebnis erscheint in einem kleinen Fenster.
- **Display:** In der View *Display* (*Window → Show View → Display*) können Sie beliebige Ausdrücke eintippen, markieren und mit ++ctrl+shift+d++ (Mac: ++cmd+shift+d++) auswerten.
- Und am einfachsten: Fahren Sie im Editor mit der Maus über eine Variable. Ihr Wert erscheint dann als Tooltip.

Im Simulator stehen bereits drei Ausdrücke in der View *Expressions*. Springen Sie mit *Resume* (++f8++) von Teilnehmer zu Teilnehmer:

<iframe src="../files/debugger.html#4" width="100%" height="1250" style="border:0; display:block;" loading="lazy" title="Interaktiv: Debugger-Simulator, Fehler 4"></iframe>

Beim dritten Halt ist `this.teilnehmer[i].getName()` gleich `"Anna"`, und `name` ist ebenfalls `"Anna"`. Trotzdem ergibt der Vergleich mit `==` den Wert `false`, der Vergleich mit `equals()` dagegen `true`. In der View *Variables* sieht man auch, warum: Hinter jedem Objekt steht in Klammern eine Kennung (`id=…`), und die beiden Strings haben **unterschiedliche** Kennungen. Es sind zwei verschiedene Objekte: Der eine String wurde in der `Testklasse` als Literal `"Anna"` angelegt, der andere hat der `Scanner` aus der Eingabe erzeugt. Der Operator `==` vergleicht bei Referenztypen aber nur die **Referenzen**, nicht den Inhalt (siehe [Referenzvergleiche mit `==`](methodenstack.md#referenzvergleiche-mit) und [Die Klasse `String`](hilfsklassen.md#die-klasse-string)). Strings müssen mit `equals()` verglichen werden:

```java
if(this.teilnehmer[i].getName().equals(name))
```

Nach dieser vierten Korrektur liefert das Programm endlich die erwartete Ausgabe. Hier ist die korrigierte Version zum freien Ausprobieren. Setzen Sie selbst Breakpoints, zum Beispiel im Konstruktor von `Student` oder in der Methode `aufnehmen()` von `Kurs`, und beobachten Sie, wie die Arrays nach und nach gefüllt werden:

<iframe src="../files/debugger.html#5" width="100%" height="1250" style="border:0; display:block;" loading="lazy" title="Interaktiv: Debugger-Simulator, korrigierte Version"></iframe>

??? example "Die korrigierten Klassen"

    === "Student.java"
        ```java
        public class Student
        {
        	private String name;
        	private double[] noten;
        	private int anzahlNoten;

        	public Student(String name, int maxNoten)
        	{
        		this.name = name;
        		this.noten = new double[maxNoten];
        		this.anzahlNoten = 0;
        	}

        	public String getName()
        	{
        		return this.name;
        	}

        	public void addNote(double note)
        	{
        		this.noten[this.anzahlNoten] = note;
        		this.anzahlNoten++;
        	}

        	public double durchschnitt()
        	{
        		double summe = 0.0;
        		for(int i = 0; i < this.anzahlNoten; i++)
        		{
        			summe = summe + this.noten[i];
        		}
        		return summe / this.anzahlNoten;
        	}

        	public boolean hatBestanden()
        	{
        		for(int i = 0; i < this.anzahlNoten; i++)
        		{
        			if(this.noten[i] > 4.0)
        			{
        				return false;
        			}
        		}
        		return true;
        	}

        	@Override
        	public String toString()
        	{
        		return this.name + " (Durchschnitt " + this.durchschnitt() + ")";
        	}
        }
        ```

    === "Kurs.java"
        ```java
        public class Kurs
        {
        	private Student[] teilnehmer;
        	private int anzahl;

        	public Kurs(int maxTeilnehmer)
        	{
        		this.teilnehmer = new Student[maxTeilnehmer];
        		this.anzahl = 0;
        	}

        	public void aufnehmen(Student student)
        	{
        		this.teilnehmer[this.anzahl] = student;
        		this.anzahl++;
        	}

        	public int getAnzahl()
        	{
        		return this.anzahl;
        	}

        	public Student besterStudent()
        	{
        		Student bester = this.teilnehmer[0];
        		for(int i = 1; i < this.anzahl; i++)
        		{
        			if(this.teilnehmer[i].durchschnitt() < bester.durchschnitt())
        			{
        				bester = this.teilnehmer[i];
        			}
        		}
        		return bester;
        	}

        	public int anzahlBestanden()
        	{
        		int zaehler = 0;
        		for(int i = 0; i < this.anzahl; i++)
        		{
        			if(this.teilnehmer[i].hatBestanden())
        			{
        				zaehler++;
        			}
        		}
        		return zaehler;
        	}

        	public Student suchen(String name)
        	{
        		for(int i = 0; i < this.anzahl; i++)
        		{
        			if(this.teilnehmer[i].getName().equals(name))
        			{
        				return this.teilnehmer[i];
        			}
        		}
        		return null;
        	}
        }
        ```

## Weitere nützliche Funktionen des Debuggers

| Funktion | Bedienung | Wozu? |
|----------|-----------|-------|
| *Run to Line* | Cursor in die Zeile setzen, ++ctrl+r++ (Mac: ++cmd+r++) | Das Programm läuft bis zu dieser Zeile weiter, ohne dass man dort einen Breakpoint setzen muss. |
| *Skip All Breakpoints* | Schaltfläche in der View *Breakpoints* | Schaltet alle Breakpoints vorübergehend aus, ohne sie zu löschen. |
| *Drop to Frame* | rechte Maustaste auf eine Methode in der View *Debug* | Springt an den Anfang dieser Methode zurück und führt sie noch einmal aus. Praktisch, wenn man die entscheidende Stelle gerade „verpasst“ hat. Achtung: Änderungen an Objekten werden dabei nicht rückgängig gemacht. |
| *Watchpoint* | Doppelklick auf den Rand neben der Deklaration einer Objektvariablen | Der Debugger hält an, sobald die Objektvariable gelesen oder geändert wird (z.B. jedes Mal, wenn sich `anzahl` ändert). |
| *Use Step Filters* | ++shift+f5++ | Schaltet das Überspringen von Bibliotheksmethoden bei *Step Into* ein oder aus. |
| *Debug* (zuletzt gestartet) | ++f11++ (Mac: ++cmd+f11++) | Startet das zuletzt gestartete Programm erneut im Debug-Modus. |

## Strategien für die Fehlersuche

Der Debugger ist ein Werkzeug, er findet den Fehler nicht von allein. Die folgenden Strategien helfen, systematisch vorzugehen:

1. **Den Fehler reproduzieren.** Finden Sie zuerst eine Eingabe, bei der der Fehler zuverlässig auftritt. Einen Fehler, der nur manchmal auftritt, kann man kaum untersuchen.
2. **Erwartung formulieren.** Schreiben Sie auf, welches Ergebnis Sie erwarten, am besten mit konkreten Zahlen (wie oben mit Papier und Bleistift). Nur dann erkennen Sie im Debugger den Moment, in dem ein Wert vom erwarteten Wert abweicht.
3. **Eine Hypothese aufstellen und überprüfen.** Stochern Sie nicht wahllos im Programm herum. Überlegen Sie, wo der Fehler stecken könnte, setzen Sie dort einen Breakpoint und prüfen Sie Ihre Vermutung. Stimmt sie nicht, haben Sie trotzdem etwas gelernt: Dieser Teil ist in Ordnung.
4. **Den Bereich eingrenzen.** Stimmt ein Wert an einer Stelle noch und an einer späteren Stelle nicht mehr, liegt der Fehler dazwischen. Prüfen Sie die Mitte, und halbieren Sie den Bereich so lange, bis nur noch wenige Zeilen übrig sind.
5. **Immer nur eine Änderung auf einmal.** Ändern Sie nach dem Finden eines Fehlers genau diese eine Stelle und testen Sie erneut. Wer viele Dinge gleichzeitig ändert, weiß hinterher nicht, welche Änderung geholfen (oder geschadet) hat.
6. **Den Code erklären.** Erklären Sie jemandem Zeile für Zeile, was Ihr Programm tut. Oft fällt einem der Fehler dabei selbst auf. Das funktioniert erstaunlicherweise auch dann, wenn das Gegenüber nur eine Gummiente auf dem Schreibtisch ist (*Rubber Duck Debugging*).
7. **Eine Pause machen.** Nach einer Stunde erfolglosen Suchens hilft ein Spaziergang oft mehr als eine weitere Stunde vor dem Bildschirm.

Und zum Schluss: Gut strukturierter Code mit kurzen Methoden und aussagekräftigen Namen ist viel leichter zu debuggen als eine lange, unübersichtliche Methode (siehe [Clean Code](cleancode.md) und [Refactoring](refactoring.md)). In einer Methode mit fünf Zeilen versteckt sich ein Fehler nicht lange.

## Übungen

Die folgenden kleinen Programme enthalten jeweils (mindestens) einen Fehler. Kopieren Sie sie nach Eclipse und finden Sie die Fehler **mit dem Debugger**, auch wenn Sie sie vielleicht schon beim Lesen sehen. Überlegen Sie vor dem Debuggen immer zuerst, welche Ausgabe Sie erwarten.

??? question "Übung 1 – Maximum"

    ```java
    public class Uebung1
    {
    	public static int maximum(int[] zahlen)
    	{
    		int max = 0;
    		for(int i = 0; i < zahlen.length; i++)
    		{
    			if(zahlen[i] > max)
    			{
    				max = zahlen[i];
    			}
    		}
    		return max;
    	}

    	public static void main(String[] args)
    	{
    		int[] a = { 3, 8, 1, 5 };
    		int[] b = { -7, -2, -9 };
    		System.out.println("Maximum von a : " + maximum(a));
    		System.out.println("Maximum von b : " + maximum(b));
    	}
    }
    ```

    Die Ausgabe ist:

    ```bash
    Maximum von a : 8
    Maximum von b : 0
    ```

    Setzen Sie einen Breakpoint in die Methode `maximum()` und beobachten Sie die Variable `max` für das Array `b`. Verwenden Sie einen bedingten Breakpoint, der nur für das Array `b` anhält (Tipp: `zahlen[0] < 0`).

    ??? success "Lösung"
        Für das Array `b` ist keine Zahl größer als der Startwert `0`, deshalb bleibt `max` bei `0`, obwohl `0` gar nicht im Array vorkommt. Der Startwert muss ein Element des Arrays sein: `int max = zahlen[0];` (vergleiche [Maximumwert ermitteln](arrays.md#maximumwert-ermitteln)). Dann ist die Ausgabe `Maximum von b : -2`.

??? question "Übung 2 – Array umdrehen"

    ```java
    import java.util.Arrays;

    public class Uebung2
    {
    	public static void umdrehen(int[] zahlen)
    	{
    		for(int i = 0; i < zahlen.length; i++)
    		{
    			int tmp = zahlen[i];
    			zahlen[i] = zahlen[zahlen.length - 1 - i];
    			zahlen[zahlen.length - 1 - i] = tmp;
    		}
    	}

    	public static void main(String[] args)
    	{
    		int[] a = { 1, 2, 3, 4, 5 };
    		umdrehen(a);
    		System.out.println(Arrays.toString(a));
    	}
    }
    ```

    Das Array sollte nach dem Aufruf von `umdrehen()` die Werte `[5, 4, 3, 2, 1]` enthalten. Ausgegeben wird aber `[1, 2, 3, 4, 5]`. Setzen Sie einen Breakpoint in die Schleife, klappen Sie in der View *Variables* das Array `zahlen` auf und gehen Sie mit *Resume* von Durchlauf zu Durchlauf.

    ??? success "Lösung"
        Nach drei Durchläufen ist das Array `[5, 4, 3, 2, 1]`, also bereits umgedreht. Die Schleife läuft aber weiter und tauscht die Werte im vierten und fünften Durchlauf wieder zurück. Es darf nur bis zur Mitte getauscht werden: `for(int i = 0; i < zahlen.length / 2; i++)`. Bei ungerader Länge bleibt das mittlere Element einfach stehen.

??? question "Übung 3 – Palindrom"

    ```java
    public class Uebung3
    {
    	public static boolean istPalindrom(String s)
    	{
    		int links = 0;
    		int rechts = s.length();
    		while(links < rechts)
    		{
    			if(s.charAt(links) != s.charAt(rechts))
    			{
    				return false;
    			}
    			links++;
    			rechts--;
    		}
    		return true;
    	}

    	public static void main(String[] args)
    	{
    		System.out.println(istPalindrom("otto"));
    		System.out.println(istPalindrom("rentner"));
    		System.out.println(istPalindrom("java"));
    	}
    }
    ```

    Das Programm bricht mit folgendem Stack Trace ab:

    ```bash
    Exception in thread "main" java.lang.StringIndexOutOfBoundsException: Index 4 out of bounds for length 4
    	at java.base/jdk.internal.util.Preconditions$1.apply(Preconditions.java:55)
    	at java.base/jdk.internal.util.Preconditions$1.apply(Preconditions.java:52)
    	at java.base/jdk.internal.util.Preconditions$4.apply(Preconditions.java:213)
    	at java.base/jdk.internal.util.Preconditions$4.apply(Preconditions.java:210)
    	at java.base/jdk.internal.util.Preconditions.outOfBounds(Preconditions.java:98)
    	at java.base/jdk.internal.util.Preconditions.outOfBoundsCheckIndex(Preconditions.java:106)
    	at java.base/jdk.internal.util.Preconditions.checkIndex(Preconditions.java:302)
    	at java.base/java.lang.String.checkIndex(String.java:4930)
    	at java.base/java.lang.StringLatin1.charAt(StringLatin1.java:46)
    	at java.base/java.lang.String.charAt(String.java:1629)
    	at Uebung3.istPalindrom(Uebung3.java:9)
    	at Uebung3.main(Uebung3.java:21)
    ```

    Welche Zeile des Stack Traces ist für Sie interessant? Lassen Sie den Debugger an der Exception anhalten und sehen Sie sich `links`, `rechts` und `s` an.

    ??? success "Lösung"
        Interessant ist die erste Zeile, die eine eigene Klasse nennt: `at Uebung3.istPalindrom(Uebung3.java:9)`. Alle Zeilen darüber gehören zur Java-Bibliothek. In Zeile 9 wird `s.charAt(rechts)` mit `rechts = 4` aufgerufen, der String `"otto"` hat aber nur die Indizes `0` bis `3`. Der letzte Index eines Strings ist `s.length() - 1`: `int rechts = s.length() - 1;`. Dann gibt das Programm `true`, `true` und `false` aus.

??? question "Übung 4 – Tauschen"

    ```java
    public class Uebung4
    {
    	public static void tauschen(int a, int b)
    	{
    		int tmp = a;
    		a = b;
    		b = tmp;
    	}

    	public static void main(String[] args)
    	{
    		int x = 3;
    		int y = 7;
    		tauschen(x, y);
    		System.out.println("x = " + x + ", y = " + y);
    	}
    }
    ```

    Die Ausgabe ist `x = 3, y = 7`, die Werte wurden also nicht getauscht. Setzen Sie einen Breakpoint auf den Aufruf von `tauschen()`, gehen Sie mit *Step Into* in die Methode hinein und beobachten Sie die Variablen. Klicken Sie in der View *Debug* abwechselnd auf `tauschen()` und auf `main()`. Was fällt Ihnen auf?

    ??? success "Lösung"
        In `tauschen()` werden `a` und `b` korrekt getauscht. Klickt man in der View *Debug* auf `main()`, sieht man aber, dass `x` und `y` unverändert sind. `a` und `b` sind eigene lokale Variablen der Methode `tauschen()`, die beim Aufruf mit **Kopien** der Werte von `x` und `y` belegt werden (siehe [Methodenstack](methodenstack.md#werte-vs-referenztypen)). Mit einer Methode, die zwei `int`-Parameter hat, lassen sich zwei Variablen des Aufrufers nicht tauschen. Möglich ist es dagegen für zwei Elemente eines Arrays, z.B. mit `tauschen(int[] a, int i, int j)`, denn dann zeigen Parameter und Argument auf dasselbe Array.

??? question "Übung 5 – Das Programm hängt"

    ```java
    public class Uebung5
    {
    	public static int summeBis(int n)
    	{
    		int summe = 0;
    		int i = 1;
    		while(i <= n)
    		{
    			summe = summe + i;
    		}
    		return summe;
    	}

    	public static void main(String[] args)
    	{
    		System.out.println("Summe bis 4 : " + summeBis(4));
    	}
    }
    ```

    Das Programm gibt nichts aus und endet nicht. Starten Sie es im Debug-Modus (ohne Breakpoint) und klicken Sie in der View *Debug* auf den Thread `main` und dann auf die Schaltfläche *Suspend* (das Pause-Symbol). Wo steht das Programm? Gehen Sie dann mit *Step Over* weiter und beobachten Sie die Variablen.

    ??? success "Lösung"
        Das Programm steht in der `while`-Schleife in `summeBis()`. Mit *Step Over* sieht man, dass `summe` immer größer wird, `i` aber immer `1` bleibt. Die Bedingung `i <= n` ist also immer `true`, es handelt sich um eine Endlosschleife. Es fehlt `i++;` im Schleifenkörper. Danach ist die Ausgabe `Summe bis 4 : 10`. Ein Programm, das hängt, beendet man in Eclipse mit dem roten *Terminate*-Quadrat in der Konsole oder in der Werkzeugleiste.

??? question "Übung 6 – Debuggen Sie Ihre eigenen Programme"

    Nehmen Sie ein Programm aus einer der letzten Übungen oder Aufgaben, z.B. eine Methode mit einem Array als Parameter. Setzen Sie einen Breakpoint am Anfang von `main()` und gehen Sie mit *Step Into* durch das **gesamte** Programm, bis es endet. Sagen Sie vor jedem Schritt voraus, welche Zeile als Nächstes ausgeführt wird und welche Variable welchen Wert bekommt. Wo lagen Sie daneben?

## Zusammenfassung

- Es gibt **Syntaxfehler** (findet der Compiler), **Laufzeitfehler** (das Programm bricht mit einer Exception ab) und **logische Fehler** (das Ergebnis ist falsch).
- Ein **Stack Trace** wird von oben nach unten gelesen: Art der Exception, Meldung, Stelle des Fehlers und darunter der Weg dorthin. Interessant ist die erste Zeile, die eine eigene Klasse nennt.
- Ein **Breakpoint** wird mit einem Doppelklick auf den linken Rand gesetzt. Das Programm muss mit **Debug As** gestartet werden, damit es dort anhält.
- **Resume** (++f8++) läuft bis zum nächsten Breakpoint, **Step Over** (++f6++) führt eine Zeile aus, **Step Into** (++f5++) springt in eine Methode hinein, **Step Return** (++f7++) springt aus ihr heraus.
- Die View **Debug** zeigt den Aufrufstack, die View **Variables** die Werte von Variablen, Objekten und Arrays. In der View **Expressions** und mit **Inspect** lassen sich Ausdrücke auswerten.
- **Bedingte Breakpoints** halten nur an, wenn eine Bedingung erfüllt ist, **Exception Breakpoints** bei einer bestimmten Exception.
- Debugging ist systematisches Vorgehen: Fehler reproduzieren, Erwartung formulieren, Hypothese aufstellen und überprüfen, immer nur eine Änderung auf einmal.
