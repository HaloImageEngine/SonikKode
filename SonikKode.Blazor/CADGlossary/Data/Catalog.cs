using System.Text.Json;

namespace SonikKode.Blazor.CADGlossary.Data;

/// <summary>One of the nine subject areas. Slug is also the first part of the page address.</summary>
public record Category(string Slug, string Name, string Icon, string Blurb);

/// <summary>A screenshot shown on a term page. Path is relative to wwwroot.</summary>
public record Shot(string Path, string Caption);

/// <summary>Everything about a term that more than one page needs. Slug looks like "electronics/schematic".</summary>
public record Term(
    string Slug,
    string Name,
    string CategorySlug,
    string Definition,
    string? Example,
    string[] Related,
    Shot[] Shots,
    string? Video,
    string VideoSearch);

/// <summary>Lookup helpers. The data itself is in Catalog.Data.cs.</summary>
public static partial class Catalog
{
    /// <summary>Where the glossary lives on the SonikKode site. Pages, images and videos all sit under it.</summary>
    public const string Root = "CADGlossary";

    /// <summary>The address of a term or category page, for example "CADGlossary/blender/bevel".</summary>
    public static string Url(string slug) => $"{Root}/{slug}";

    public static Category GetCategory(string slug) => Categories.First(c => c.Slug == slug);

    public static Term GetTerm(string slug) => Terms.First(t => t.Slug == slug);

    /// <summary>The terms of one category, in the order the glossary lists them.</summary>
    public static List<Term> InCategory(string categorySlug) => Terms.Where(t => t.CategorySlug == categorySlug).ToList();

    /// <summary>
    /// Search keywords (lower case) and the term page each one opens, from Data/search-routes.json.
    /// Routes are stored as "/category/term" and returned here without the leading slash, like Term.Slug.
    /// </summary>
    public static IReadOnlyDictionary<string, string> Routes => routes.Value;

    private static readonly Lazy<IReadOnlyDictionary<string, string>> routes = new(LoadRoutes);

    /// <summary>Every keyword of each term slug, for ranking.</summary>
    private static readonly Lazy<ILookup<string, string>> keywordsBySlug =
        new(() => Routes.ToLookup(r => r.Value, r => r.Key));

    private static IReadOnlyDictionary<string, string> LoadRoutes()
    {
        using var stream = typeof(Catalog).Assembly.GetManifestResourceStream("search-routes.json")
            ?? throw new InvalidOperationException("Data/search-routes.json is not embedded in the app.");
        using var doc = JsonDocument.Parse(stream);
        return doc.RootElement.GetProperty("routes").EnumerateObject()
            .ToDictionary(p => Normalize(p.Name), p => p.Value.GetString()!.Trim('/'));
    }

    /// <summary>Routes in the JSON that point at no term, and terms that have no keyword. Both should be empty.</summary>
    public static (List<string> BadRoutes, List<string> TermsWithoutKeywords) CheckRoutes()
    {
        var slugs = Terms.Select(t => t.Slug).ToHashSet();
        var bad = Routes.Where(r => !slugs.Contains(r.Value)).Select(r => $"{r.Key} -> /{r.Value}").ToList();
        var missing = Terms.Where(t => !keywordsBySlug.Value.Contains(t.Slug)).Select(t => t.Slug).ToList();
        return (bad, missing);
    }

    private static string Normalize(string text) => string.Join(' ', text.Trim().ToLowerInvariant().Split(' ', StringSplitOptions.RemoveEmptyEntries));

    /// <summary>
    /// Terms matching the text, best first: exact keyword from search-routes.json or exact name,
    /// then keyword or name starting with the text, then containing it, then a definition containing it.
    /// </summary>
    public static IEnumerable<Term> Search(string text)
    {
        var q = Normalize(text);
        if (q.Length == 0) return [];
        return Terms
            .Select(t => (Term: t, Rank: Rank(t, q)))
            .Where(x => x.Rank < 4)
            .OrderBy(x => x.Rank)
            .ThenBy(x => x.Term.Name.Length)
            .ThenBy(x => x.Term.Name)
            .Select(x => x.Term);
    }

    /// <summary>The single term a search should open, or null when nothing matches.</summary>
    public static Term? BestMatch(string? text)
    {
        if (string.IsNullOrWhiteSpace(text)) return null;
        // A keyword in the JSON goes straight to its page.
        if (Routes.TryGetValue(Normalize(text), out var slug) && Terms.FirstOrDefault(t => t.Slug == slug) is { } exact)
            return exact;
        return Search(text).FirstOrDefault();
    }

    private static int Rank(Term t, string q)
    {
        const StringComparison ic = StringComparison.OrdinalIgnoreCase;
        var words = keywordsBySlug.Value[t.Slug].Append(t.Name).ToList();
        if (words.Any(w => w.Equals(q, ic))) return 0;
        if (words.Any(w => w.StartsWith(q, ic))) return 1;
        if (words.Any(w => w.Contains(q, ic))) return 2;
        if (t.Definition.Contains(q, ic)) return 3;
        return 4;
    }
}
