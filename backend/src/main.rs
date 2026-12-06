use std::collections::BTreeMap;
use std::fs;
use std::path::Path;

struct Highlight {
    name: String,
    lang: String,
    description: String,
    url: String
}

struct Project {
    id: String,
    title: String,
    short_title: String,
    summary: String,
    category: String,
    category_label: String,
    status: String,
    year: String,
    order: i32,
    featured: bool,
    stack: Vec<String>,
    repo_url: Option<String>,
    live_url: Option<String>,
    wiki_url: Option<String>,
    server_address: Option<String>,
    highlights: Vec<Highlight>
}

fn unquote(raw: &str) -> String {
    let s = raw.trim();
    if s.len() >= 2 && ((s.starts_with('"') && s.ends_with('"')) || (s.starts_with('\'') && s.ends_with('\''))) {
        s[1..s.len() - 1].to_string()
    } else { s.to_string() }
}

fn parse_inline_list(raw: &str) -> Vec<String> {
    let s = raw.trim();
    let inner = s.strip_prefix('[').and_then(|v| v.strip_suffix(']')).unwrap_or(s);
    inner.split(',').map(unquote).filter(|v| !v.is_empty()).collect()
}

fn json_escape(input: &str) -> String {
    let mut out = String::with_capacity(input.len() + 8);
    for ch in input.chars() {
        match ch {
            '"' => out.push_str("\\\""),
            '\\' => out.push_str("\\\\"),
            '\n' => out.push_str("\\n"),
            '\r' => out.push_str("\\r"),
            '\t' => out.push_str("\\t"),
            c if (c as u32) < 0x20 => out.push_str(&format!("\\u{:04x}", c as u32)),
            c => out.push(c)
        }
    }
    out
}

fn validate_https_url(raw: String, field: &str, path: &Path) -> Result<String, String> {
    if raw.starts_with("https://") && !raw.chars().any(char::is_whitespace) {
        Ok(raw)
    } else {
        Err(format!("invalid or non-HTTPS URL for `{}` in {}: {}", field, path.display(), raw))
    }
}

fn json_opt(val: &Option<String>) -> String {
    match val {
        Some(s) => format!("\"{}\"", json_escape(s)),
        None => "null".to_string()
    }
}

fn parse_project(path: &Path) -> Result<Project, String> {
    let raw = fs::read_to_string(path).map_err(|e| e.to_string())?;
    let mut parts = raw.splitn(3, "---");
    let _ = parts.next();
    let fm = parts.next().ok_or_else(|| format!("missing frontmatter in {}", path.display()))?;
    let id = path.file_stem().and_then(|s| s.to_str()).ok_or_else(|| "invalid filename".to_string())?.to_string();

    let mut project = Project {
        id,
        title: String::new(),
        short_title: String::new(),
        summary: String::new(),
        category: String::new(),
        category_label: String::new(),
        status: String::new(),
        year: String::new(),
        order: 10,
        featured: false,
        stack: Vec::new(),
        repo_url: None,
        live_url: None,
        wiki_url: None,
        server_address: None,
        highlights: Vec::new()
    };

    let mut in_highlights = false;
    let mut current: Option<Highlight> = None;
    for line in fm.lines() {
        let trimmed = line.trim();
        if trimmed.is_empty() { continue; }

        if in_highlights {
            if !line.starts_with(' ') && !line.starts_with('-') {
                if let Some(item) = current.take() { project.highlights.push(item); }
                in_highlights = false;
            } else {
                if let Some(rest) = trimmed.strip_prefix("- ") {
                    if let Some(item) = current.take() { project.highlights.push(item); }
                    let mut item = Highlight { name: String::new(), lang: String::new(), description: String::new(), url: String::new() };
                    if let Some((k, v)) = rest.split_once(':') && k.trim() == "name" { item.name = unquote(v); }
                    current = Some(item);
                } else if let (Some(item), Some((k, v))) = (current.as_mut(), trimmed.split_once(':')) {
                    match k.trim() {
                        "name" => item.name = unquote(v),
                        "lang" => item.lang = unquote(v),
                        "description" => item.description = unquote(v),
                        "url" => item.url = validate_https_url(unquote(v), "highlights.url", path)?,
                        _ => {}
                    }
                }
                continue;
            }
        }

        let Some((key, val)) = trimmed.split_once(':') else { continue; };
        let key = key.trim();
        let val = val.trim();

        match key {
            "title" => project.title = unquote(val),
            "shortTitle" => project.short_title = unquote(val),
            "summary" => project.summary = unquote(val),
            "category" => project.category = unquote(val),
            "categoryLabel" => project.category_label = unquote(val),
            "status" => project.status = unquote(val),
            "year" => project.year = unquote(val),
            "order" => project.order = val.parse().unwrap_or(10),
            "featured" => project.featured = val == "true",
            "stack" => project.stack = parse_inline_list(val),
            "repoUrl" => project.repo_url = Some(validate_https_url(unquote(val), "repoUrl", path)?),
            "liveUrl" => project.live_url = Some(validate_https_url(unquote(val), "liveUrl", path)?),
            "wikiUrl" => project.wiki_url = Some(validate_https_url(unquote(val), "wikiUrl", path)?),
            "serverAddress" => project.server_address = Some(unquote(val)),
            "highlights" => in_highlights = true,
            _ => {}
        }
    }

    if let Some(item) = current.take() { project.highlights.push(item); }
    Ok(project)
}

fn render_projects_json(projects: &[Project]) -> String {
    let mut out = String::from("{\n  \"author\": \"adasjusk\",\n  \"engine\": \"rust\",\n  \"url\": \"https://adasjusk.is-a.dev\",\n");
    out.push_str(&format!("  \"count\": {},\n  \"projects\": [\n", projects.len()));

    for (i, p) in projects.iter().enumerate() {
        let stack_json: Vec<String> = p.stack.iter().map(|s| format!("\"{}\"", json_escape(s))).collect();
        let highlights_json: Vec<String> = p.highlights.iter().map(|h| {
            format!("      {{ \"name\": \"{}\", \"lang\": \"{}\", \"description\": \"{}\", \"url\": \"{}\" }}", json_escape(&h.name), json_escape(&h.lang), json_escape(&h.description), json_escape(&h.url))
        }).collect();

        out.push_str("    {\n");
        out.push_str(&format!("      \"id\": \"{}\",\n", json_escape(&p.id)));
        out.push_str(&format!("      \"url\": \"https://adasjusk.is-a.dev/projects/{}\",\n", json_escape(&p.id)));
        out.push_str(&format!("      \"title\": \"{}\",\n", json_escape(&p.title)));
        out.push_str(&format!("      \"shortTitle\": \"{}\",\n", json_escape(&p.short_title)));
        out.push_str(&format!("      \"summary\": \"{}\",\n", json_escape(&p.summary)));
        out.push_str(&format!("      \"category\": \"{}\",\n", json_escape(&p.category)));
        out.push_str(&format!("      \"categoryLabel\": \"{}\",\n", json_escape(&p.category_label)));
        out.push_str(&format!("      \"status\": \"{}\",\n", json_escape(&p.status)));
        out.push_str(&format!("      \"year\": \"{}\",\n", json_escape(&p.year)));
        out.push_str(&format!("      \"featured\": {},\n", p.featured));
        out.push_str(&format!("      \"stack\": [{}],\n", stack_json.join(", ")));
        out.push_str(&format!("      \"repoUrl\": {},\n", json_opt(&p.repo_url)));
        out.push_str(&format!("      \"liveUrl\": {},\n", json_opt(&p.live_url)));
        out.push_str(&format!("      \"wikiUrl\": {},\n", json_opt(&p.wiki_url)));
        out.push_str(&format!("      \"serverAddress\": {},\n", json_opt(&p.server_address)));
        if highlights_json.is_empty() {
            out.push_str("      \"highlights\": []\n");
        } else {
            out.push_str("      \"highlights\": [\n");
            out.push_str(&highlights_json.join(",\n"));
            out.push_str("\n      ]\n");
        }
        if i + 1 < projects.len() { out.push_str("    },\n"); } else { out.push_str("    }\n"); }
    }

    out.push_str("  ]\n}");
    out
}

fn render_stats_json(projects: &[Project]) -> String {
    let mut by_category: BTreeMap<&str, usize> = BTreeMap::new();
    let mut total_modules = 0usize;
    let mut scp_plugins = 0usize;
    let mut mc_plugins = 0usize;
    for p in projects {
        *by_category.entry(p.category.as_str()).or_insert(0) += 1;
        total_modules += p.highlights.len();
        if p.category == "scp" { scp_plugins += p.highlights.len(); }
        if p.category == "minecraft" { mc_plugins += p.highlights.len(); }
    }

    let cats: Vec<String> = by_category.iter().map(|(k, v)| format!("    \"{}\": {}", json_escape(k), v)).collect();
    format!("{{\n  \"engine\": \"rust\",\n  \"projects\": {},\n  \"modules\": {},\n  \"scpPlugins\": {},\n  \"mcPlugins\": {},\n  \"categories\": {{\n{}\n  }}\n}}", projects.len(), total_modules, scp_plugins, mc_plugins, cats.join(",\n"))
}

fn render_llms_txt(projects: &[Project]) -> String {
    let mut out = String::new();
    out.push_str("# adasjusk\n\n");
    out.push_str("> Personal portfolio of Adas (adasjusk), a backend developer, server engineer, and embedded device engineer from Lithuania running CachyOS Linux. Founder of OrangStudio (oranges.lt), builder of privacy-focused tools, Linux server manager, and developer of C# SCP:SL LabApi plugins and Java Bukkit-based / multi-loader Minecraft plugins.\n\n");
    out.push_str("## Site Pages\n\n");
    out.push_str("- [Home](https://adasjusk.is-a.dev/): About Adas, ASCII portrait, technical stack, SCP:SL & Minecraft plugins, and hosted servers.\n");
    out.push_str("- [Projects](https://adasjusk.is-a.dev/projects): Filterable project and plugin catalog.\n\n");
    out.push_str("## Projects & Suites\n\n");
    for p in projects {
        out.push_str(&format!("- [{}](https://adasjusk.is-a.dev/projects/{}): {} ({})\n", p.title, p.id, p.summary, p.category_label));
        for h in &p.highlights {
            out.push_str(&format!("  - [{}]({}) [{}]: {}\n", h.name, h.url, h.lang, h.description));
        }
    }
    out.push_str("\n## Servers\n\n");
    out.push_str("- Orange MC: `mc.oranges.lt` (Minecraft Java anarchy server, no resets, Bukkit-based & multi-loader plugins). Website: https://oranges.lt/minecraft | Wiki: https://wiki.oranges.lt/minecraft\n");
    out.push_str("- Orange SCP:SL: `scp.oranges.lt:7778` (LabApi C# modded servers). Wiki: https://wiki.oranges.lt/scp\n");
    out.push_str("- Live Status: https://oranges.lt/status.html\n\n");
    out.push_str("## Machine-Readable Endpoints\n\n");
    out.push_str("- [Projects JSON](https://adasjusk.is-a.dev/api/projects.json): Full structured project and plugin catalog generated by the Rust static backend.\n");
    out.push_str("- [Stats JSON](https://adasjusk.is-a.dev/api/stats.json): Counts of projects, modules, SCP:SL plugins, and Minecraft plugins.\n\n");
    out.push_str("## Contact & Links\n\n");
    out.push_str("- Email: adasjusk@oranges.lt\n");
    out.push_str("- GitHub: https://github.com/adasjusk\n");
    out.push_str("- Orange Studios GitHub: https://github.com/Orang-Studio\n");
    out.push_str("- Orange Studios Website: https://oranges.lt\n");
    out.push_str("- Discord: https://discord.gg/cpkfnRuRv7\n");
    out.push_str("- YouTube: https://www.youtube.com/@adasjusk");
    out
}

fn main() {
    let content_dir = Path::new("frontend/content/projects");
    let out_dir = Path::new("public/api");
    fs::create_dir_all(out_dir).expect("failed to create public/api");
    let mut projects = Vec::new();
    if content_dir.exists() {
        let entries = fs::read_dir(content_dir).expect("failed to read frontend/content/projects");
        for entry in entries.flatten() {
            let path = entry.path();
            if path.extension().and_then(|e| e.to_str()) == Some("md") {
                match parse_project(&path) {
                    Ok(p) => projects.push(p),
                    Err(err) => {
                        eprintln!("error parsing {}: {}", path.display(), err);
                        std::process::exit(1);
                    }
                }
            }
        }
    }

    projects.sort_by(|a, b| a.order.cmp(&b.order).then_with(|| a.id.cmp(&b.id)));
    fs::write(out_dir.join("projects.json"), render_projects_json(&projects)).expect("failed to write public/api/projects.json");
    fs::write(out_dir.join("stats.json"), render_stats_json(&projects)).expect("failed to write public/api/stats.json");
    fs::write(Path::new("public/llms.txt"), render_llms_txt(&projects)).expect("failed to write public/llms.txt");
    println!("rust backend built {} projects + llms.txt into public/", projects.len());
}