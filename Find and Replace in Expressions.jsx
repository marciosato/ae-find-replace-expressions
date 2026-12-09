// Find and Replace in Expressions  (v2)
// ScriptUI panel for After Effects / Painel ScriptUI para After Effects.
// UI in English and Portuguese (Language dropdown at the bottom of the panel).
//
// EN: one global replace per expression (no duplicated text), preview with
// before/after, automatic revert when a replacement breaks an expression,
// report (.txt), remembered settings, regex / whole word / match case,
// several scopes and optional precomp recursion.
//
// - Cada expressao recebe UMA substituicao global (sem loop que duplica texto).
// - Pre-visualizacao antes de aplicar, com antes/depois.
// - Se a substituicao quebrar uma expressao, ela e revertida automaticamente.
// - Relatorio detalhado (pode ser salvo em .txt).
// - Lembra os ultimos valores (app.settings).
// - Escopos: todas as comps, comps selecionadas no Project, comp ativa,
//   layers selecionados, propriedades selecionadas. Opcao de entrar em precomps.
// - Opcoes: diferenciar maiusculas, palavra inteira, expressao regular.
//
// Textos com acento estao escritos como \uXXXX para o arquivo funcionar
// em qualquer codificacao.
//-----------------------------------------------------

(function FindReplaceInExpressions(thisObj) {

    var SETTINGS_SECTION = "FindReplaceInExpressions";
    var NARROW_WIDTH = 440;
    var lastReport = null;

    //-------------------------------------------------
    // Configuracoes persistentes
    //-------------------------------------------------
    function getSetting(key, def) {
        try {
            if (app.settings.haveSetting(SETTINGS_SECTION, key)) {
                return app.settings.getSetting(SETTINGS_SECTION, key);
            }
        } catch (e) {}
        return def;
    }

    function setSetting(key, value) {
        try { app.settings.saveSetting(SETTINGS_SECTION, key, String(value)); } catch (e) {}
    }

    //-------------------------------------------------
    // Textos / Strings (pt = Portugues, en = English)
    //-------------------------------------------------
    var LANG_CODES = ["auto", "pt", "en"];
    var STR = {};

    STR.en = {
        title: "Find and Replace in Expressions",
        find: "Find:",
        replace: "Replace with:",
        scope: "Scope:",
        scopes: [
            "All compositions",
            "Selected compositions (Project panel)",
            "Active composition",
            "Selected layers",
            "Selected properties"
        ],
        matchCase: "Match case",
        wholeWord: "Whole word",
        regex: "Regular expression",
        precomps: "Include precomps",
        preview: "Preview before replacing",
        btnFind: "Find",
        btnReplace: "Replace",
        btnSwap: "Swap",
        btnReport: "Report",
        tipSwap: "Swaps the contents of the Find and Replace fields",
        tipPrecomps: "Also searches inside the precomps that are used (recursively)",
        tipWholeWord: "Only matches the whole word (e.g. 'Line' does not match 'Outline')",
        enterFind: "Enter the text to find.",
        looksRegex: "The Find text looks like a regular expression, but the \"Regular expression\" option is off.\n\n" +
            "Yes: turn on \"Regular expression\" and search as regex.\n" +
            "No: search for the text exactly as typed.",
        badRegex: "Invalid regular expression:\n",
        noComp: "Open or select a composition first.",
        noProjectComps: "Select one or more compositions in the Project panel.",
        noLayers: "No layers selected.",
        noProps: "No properties selected.",
        nothingFound: "No matches found.",
        searching: "Searching...",
        applying: "Applying...",
        resultsTitle: "Results",
        colComp: "Composition",
        colLayer: "Layer",
        colProp: "Property",
        colCount: "Matches",
        colStatus: "Status",
        before: "Before",
        after: "After",
        applySel: "Apply selected",
        applyAll: "Apply all",
        cancel: "Cancel",
        close: "Close",
        saveTxt: "Save .txt",
        txtFilter: "Text:*.txt",
        saveFail: "Could not save the file.",
        uiFail: "Could not open the user interface.",
        noReport: "No replacement has been made in this session yet.",
        reportTitle: "Last replacement report",
        stChanged: "CHANGED",
        stChangedStillErr: "CHANGED (still has an error)",
        stReverted: "REVERTED (it broke the expression)",
        stFailed: "FAILED",
        stChangedMeanwhile: "SKIPPED (expression changed)",
        undoName: "Find and Replace in Expressions",
        error: "Error: ",
        line: "line",
        rpDate: "Date",
        rpScope: "Scope",
        rpFind: "Find",
        rpReplace: "Replace with",
        rpOptions: "Options",
        rpSummary: "Summary",
        rpOcc: "matches",
        rpMessage: "Message",
        rpBefore: "BEFORE",
        rpAfter: "AFTER",
        langLabel: "Language:",
        langOptions: ["Automatic (system language)", "Portugu\u00EAs", "English"],
        langChanged: "The new language will be used the next time the panel is opened.",
        previewHead: function (total, n) {
            return total + " match(es) in " + n + " expression(s). Select items to see before/after.";
        },
        foundNoChange: function (n) {
            return n + " expression(s) found. Nothing was changed.";
        },
        summary: function (occ, ok, reverted, failed, skipped) {
            var m = occ + " match(es) in " + ok + " expression(s) changed";
            if (reverted) m += ", " + reverted + " reverted";
            if (failed) m += ", " + failed + " failed";
            if (skipped) m += ", " + skipped + " skipped";
            return m + ".";
        }
    };

    STR.pt = {
        title: "Localizar e Substituir em Express\u00F5es",
        find: "Localizar:",
        replace: "Substituir por:",
        scope: "Escopo:",
        scopes: [
            "Todas as composi\u00E7\u00F5es",
            "Composi\u00E7\u00F5es selecionadas (painel Project)",
            "Composi\u00E7\u00E3o ativa",
            "Layers selecionados",
            "Propriedades selecionadas"
        ],
        matchCase: "Diferenciar mai\u00FAsculas",
        wholeWord: "Palavra inteira",
        regex: "Express\u00E3o regular",
        precomps: "Incluir precomps",
        preview: "Pr\u00E9-visualizar antes de substituir",
        btnFind: "Localizar",
        btnReplace: "Substituir",
        btnSwap: "Inverter",
        btnReport: "Relat\u00F3rio",
        tipSwap: "Troca o conte\u00FAdo dos campos Localizar e Substituir",
        tipPrecomps: "Tamb\u00E9m procura dentro das precomps usadas (recursivamente)",
        tipWholeWord: "S\u00F3 encontra a palavra completa (ex.: 'Line' n\u00E3o pega 'Outline')",
        enterFind: "Digite o texto a localizar.",
        looksRegex: "O texto em Localizar parece uma express\u00E3o regular, mas a op\u00E7\u00E3o \"Express\u00E3o regular\" est\u00E1 desmarcada.\n\n" +
            "Sim: marcar \"Express\u00E3o regular\" e buscar como regex.\n" +
            "N\u00E3o: buscar o texto exatamente como foi digitado.",
        badRegex: "Express\u00E3o regular inv\u00E1lida:\n",
        noComp: "Abra ou selecione uma composi\u00E7\u00E3o primeiro.",
        noProjectComps: "Selecione uma ou mais composi\u00E7\u00F5es no painel Project.",
        noLayers: "Nenhum layer selecionado.",
        noProps: "Nenhuma propriedade selecionada.",
        nothingFound: "Nenhuma ocorr\u00EAncia encontrada.",
        searching: "Procurando...",
        applying: "Aplicando...",
        resultsTitle: "Resultados",
        colComp: "Composi\u00E7\u00E3o",
        colLayer: "Layer",
        colProp: "Propriedade",
        colCount: "Ocorr.",
        colStatus: "Status",
        before: "Antes",
        after: "Depois",
        applySel: "Aplicar selecionados",
        applyAll: "Aplicar todos",
        cancel: "Cancelar",
        close: "Fechar",
        saveTxt: "Salvar .txt",
        noReport: "Nenhuma substitui\u00E7\u00E3o foi feita ainda nesta sess\u00E3o.",
        reportTitle: "Relat\u00F3rio da \u00FAltima substitui\u00E7\u00E3o",
        stChanged: "ALTERADA",
        stChangedStillErr: "ALTERADA (ainda com erro)",
        stReverted: "REVERTIDA (quebrava a express\u00E3o)",
        stFailed: "FALHOU",
        stChangedMeanwhile: "IGNORADA (express\u00E3o mudou)",
        undoName: "Localizar e Substituir em Express\u00F5es",
        error: "Erro: ",
        line: "linha",
        txtFilter: "Texto:*.txt",
        saveFail: "N\u00E3o foi poss\u00EDvel salvar o arquivo.",
        uiFail: "N\u00E3o foi poss\u00EDvel abrir a interface.",
        rpDate: "Data",
        rpScope: "Escopo",
        rpFind: "Localizar",
        rpReplace: "Substituir por",
        rpOptions: "Op\u00E7\u00F5es",
        rpSummary: "Resumo",
        rpOcc: "ocorr.",
        rpMessage: "Mensagem",
        rpBefore: "ANTES",
        rpAfter: "DEPOIS",
        langLabel: "Idioma:",
        langOptions: ["Autom\u00E1tico (idioma do sistema)", "Portugu\u00EAs", "English"],
        langChanged: "O novo idioma ser\u00E1 usado na pr\u00F3xima vez que o painel for aberto.",
        previewHead: function (total, n) {
            return total + " ocorr\u00EAncia(s) em " + n + " express\u00E3o(\u00F5es). Selecione itens para ver antes/depois.";
        },
        foundNoChange: function (n) {
            return n + " express\u00E3o(\u00F5es) encontrada(s). Nada foi alterado.";
        },
        summary: function (occ, ok, reverted, failed, skipped) {
            var m = occ + " ocorr\u00EAncia(s) em " + ok + " express\u00E3o(\u00F5es) alterada(s)";
            if (reverted) m += ", " + reverted + " revertida(s)";
            if (failed) m += ", " + failed + " com falha";
            if (skipped) m += ", " + skipped + " ignorada(s)";
            return m + ".";
        }
    };

    // Idioma do sistema operacional (ex.: "pt-BR", "en_US").
    // 1) Windows: registro (LocaleName) / macOS: AppleLocale
    // 2) $.locale (ExtendScript)
    // 3) idioma do After Effects
    var systemLocaleCache = null;
    function getSystemLocale() {
        if (systemLocaleCache !== null) return systemLocaleCache;
        var loc = "";
        try {
            var out;
            if ($.os.indexOf("Windows") !== -1) {
                out = system.callSystem('reg query "HKCU\\Control Panel\\International" /v LocaleName');
                var m = /LocaleName\s+REG_SZ\s+(\S+)/i.exec(out || "");
                if (m) loc = m[1];
            } else {
                out = system.callSystem("defaults read -g AppleLocale");
                if (out) loc = out.replace(/\s+/g, "");
            }
        } catch (e) {}
        if (!loc) { try { loc = String($.locale || ""); } catch (e2) {} }
        if (!loc) { try { loc = String(app.isoLanguage || ""); } catch (e3) {} }
        systemLocaleCache = loc;
        return loc;
    }

    // Idioma: escolha salva no painel, ou "auto" = idioma do sistema.
    // Portugues se o sistema estiver em portugues; senao, ingles.
    function resolveLanguage(code) {
        if (code === "pt" || code === "en") return code;
        return getSystemLocale().toLowerCase().indexOf("pt") === 0 ? "pt" : "en";
    }

    var langSetting = getSetting("lang", "auto");
    var S = STR[resolveLanguage(langSetting)];

    //-------------------------------------------------
    // Busca / substituicao
    //-------------------------------------------------
    var WORD_CHARS = "A-Za-z0-9_\\u00C0-\\u024F";

    function escapeRegExp(s) {
        return s.replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&");
    }

    // Detecta texto que parece regex: escapes como \( \. \d, ou [^ .* .+
    // (nao dispara com coisas comuns em expressoes, como value[0]).
    function looksLikeRegex(s) {
        return /\\[()\[\]{}.*+?|^$\/dDwWsSbB]|\[\^|\.\*|\.\+/.test(s);
    }

    // Monta o objeto de busca. Pode lancar erro se a regex for invalida.
    function buildSearch(o) {
        var inner = o.useRegex ? o.find : escapeRegExp(o.find);
        var pattern = o.wholeWord
            ? "(^|[^" + WORD_CHARS + "])(" + inner + ")(?![" + WORD_CHARS + "])"
            : inner;
        var re = new RegExp(pattern, "g" + (o.matchCase ? "" : "i"));
        return {
            re: re,
            replace: o.replace,
            useRegex: o.useRegex,
            wholeWord: o.wholeWord,
            includePrecomps: o.includePrecomps,
            records: [],
            visitedProps: {},
            visitedComps: {}
        };
    }

    // Expande $&, $1..$99 e $$ do texto de substituicao (modo regex).
    function expandTemplate(tpl, match, groups) {
        var out = "";
        var i = 0;
        var n = tpl.length;
        while (i < n) {
            var c = tpl.charAt(i);
            if (c === "$" && i + 1 < n) {
                var d = tpl.charAt(i + 1);
                if (d === "$") { out += "$"; i += 2; continue; }
                if (d === "&") { out += match; i += 2; continue; }
                if (d >= "0" && d <= "9") {
                    var num = -1;
                    var len = 0;
                    var two = tpl.substr(i + 1, 2);
                    if (/^\d\d$/.test(two) && parseInt(two, 10) >= 1 && parseInt(two, 10) <= groups.length) {
                        num = parseInt(two, 10); len = 2;
                    } else {
                        var one = parseInt(d, 10);
                        if (one >= 1 && one <= groups.length) { num = one; len = 1; }
                    }
                    if (num > 0) {
                        out += (groups[num - 1] === undefined || groups[num - 1] === null) ? "" : groups[num - 1];
                        i += 1 + len;
                        continue;
                    }
                }
            }
            out += c;
            i++;
        }
        return out;
    }

    // Faz a substituicao global uma unica vez. Retorna {text, count}.
    function replaceAll(expr, ctx) {
        var count = 0;
        ctx.re.lastIndex = 0;
        var text = expr.replace(ctx.re, function () {
            var a = arguments;
            var groups = [];
            for (var k = 1; k < a.length - 2; k++) groups.push(a[k]);
            var prefix = "";
            var whole = a[0];
            if (ctx.wholeWord) {
                prefix = groups[0] || "";
                whole = groups[1] || "";
                groups = groups.slice(2);
            }
            count++;
            var rep = ctx.useRegex ? expandTemplate(ctx.replace, whole, groups) : ctx.replace;
            return prefix + rep;
        });
        return { text: text, count: count };
    }

    //-------------------------------------------------
    // Percorrer projeto (fase de coleta, nao altera nada)
    //-------------------------------------------------
    function safeExprError(prop) {
        try { return prop.expressionError || ""; } catch (e) { return ""; }
    }

    function propKey(prop, layer) {
        var parts = [];
        var cur = prop;
        while (cur && cur.propertyDepth > 0) {
            parts.unshift(cur.propertyIndex);
            cur = cur.parentProperty;
        }
        return layer.containingComp.id + "/" + layer.index + "/" + parts.join(".");
    }

    function propPath(prop) {
        var names = [];
        var cur = prop;
        while (cur && cur.propertyDepth > 0) {
            names.unshift(cur.name);
            cur = cur.parentProperty;
        }
        return names.join(" > ");
    }

    function collectProperty(prop, layer, ctx) {
        if (prop.propertyType !== PropertyType.PROPERTY) return;
        if (!prop.canSetExpression) return;
        var expr = prop.expression;
        if (!expr) return;

        var key = propKey(prop, layer);
        if (ctx.visitedProps[key]) return;
        ctx.visitedProps[key] = true;

        var r = replaceAll(expr, ctx);
        if (r.count === 0 || r.text === expr) return;

        ctx.records.push({
            prop: prop,
            layer: layer,
            compName: layer.containingComp.name,
            layerName: layer.index + ": " + layer.name,
            path: propPath(prop),
            before: expr,
            after: r.text,
            count: r.count,
            errorBefore: safeExprError(prop),
            status: "",
            message: ""
        });
    }

    function collectGroup(group, layer, ctx) {
        for (var i = 1; i <= group.numProperties; i++) {
            var p = group.property(i);
            if (!p) continue;
            if (p.propertyType === PropertyType.PROPERTY) {
                collectProperty(p, layer, ctx);
            } else if (p.numProperties > 0) {
                collectGroup(p, layer, ctx);
            }
        }
    }

    function collectLayer(layer, ctx, onlySelectedProps) {
        if (onlySelectedProps) {
            var sel = layer.selectedProperties;
            for (var i = 0; i < sel.length; i++) {
                if (sel[i].propertyType === PropertyType.PROPERTY) {
                    collectProperty(sel[i], layer, ctx);
                } else {
                    collectGroup(sel[i], layer, ctx);
                }
            }
            return;
        }
        collectGroup(layer, layer, ctx);
        if (ctx.includePrecomps) {
            var src = null;
            try { src = layer.source; } catch (e) {}
            if (src instanceof CompItem) collectComp(src, ctx);
        }
    }

    function collectComp(comp, ctx) {
        if (ctx.visitedComps[comp.id]) return;
        ctx.visitedComps[comp.id] = true;
        for (var j = 1; j <= comp.numLayers; j++) {
            collectLayer(comp.layer(j), ctx, false);
        }
    }

    // Retorna {units: [...], fn: function(unit, ctx), label: function(unit)} ou uma string de erro.
    function getScopeUnits(scopeIndex) {
        var i, comp, items = [];
        switch (scopeIndex) {
            case 0: // todas as comps
                for (i = 1; i <= app.project.numItems; i++) {
                    if (app.project.item(i) instanceof CompItem) items.push(app.project.item(i));
                }
                return { units: items, fn: collectComp, label: function (c) { return c.name; } };

            case 1: // selecionadas no Project
                var sel = app.project.selection;
                for (i = 0; i < sel.length; i++) {
                    if (sel[i] instanceof CompItem) items.push(sel[i]);
                }
                if (items.length === 0) return S.noProjectComps;
                return { units: items, fn: collectComp, label: function (c) { return c.name; } };

            case 2: // comp ativa
                comp = app.project.activeItem;
                if (!(comp instanceof CompItem)) return S.noComp;
                return { units: [comp], fn: collectComp, label: function (c) { return c.name; } };

            case 3: // layers selecionados
            case 4: // propriedades selecionadas
                comp = app.project.activeItem;
                if (!(comp instanceof CompItem)) return S.noComp;
                var layers = comp.selectedLayers;
                if (layers.length === 0) return (scopeIndex === 3) ? S.noLayers : S.noProps;
                for (i = 0; i < layers.length; i++) items.push(layers[i]);
                var onlyProps = (scopeIndex === 4);
                return {
                    units: items,
                    fn: function (layer, ctx) { collectLayer(layer, ctx, onlyProps); },
                    label: function (l) { return l.name; }
                };
        }
        return S.noComp;
    }

    //-------------------------------------------------
    // Janela de progresso
    //-------------------------------------------------
    function createProgress(title, total) {
        if (total < 4) {
            return { step: function () {}, close: function () {} };
        }
        var w = new Window("palette", title, undefined, { closeButton: false });
        w.orientation = "column";
        w.alignChildren = ["fill", "top"];
        var pb = w.add("progressbar", undefined, 0, total);
        pb.preferredSize = [360, 12];
        var txt = w.add("statictext", undefined, "");
        txt.characters = 50;
        w.show();
        return {
            step: function (i, label) {
                try {
                    pb.value = i;
                    txt.text = (i + 1) + "/" + total + "  " + (label || "");
                    w.update();
                } catch (e) {}
            },
            close: function () { try { w.close(); } catch (e) {} }
        };
    }

    //-------------------------------------------------
    // Aplicacao (com validacao e reversao)
    //-------------------------------------------------
    function applyRecord(rec) {
        var layer = rec.layer;
        var wasLocked = false;
        try {
            wasLocked = layer.locked;
            if (wasLocked) layer.locked = false;

            if (rec.prop.expression !== rec.before) {
                rec.status = S.stChangedMeanwhile;
                return;
            }

            rec.prop.expression = rec.after;
            if (rec.errorBefore && !rec.prop.expressionEnabled) {
                rec.prop.expressionEnabled = true;
            }

            var errAfter = safeExprError(rec.prop);
            if (errAfter && !rec.errorBefore) {
                // A substituicao quebrou uma expressao que funcionava: desfaz.
                rec.prop.expression = rec.before;
                rec.status = S.stReverted;
                rec.message = errAfter;
            } else if (errAfter) {
                rec.status = S.stChangedStillErr;
                rec.message = errAfter;
            } else {
                rec.status = S.stChanged;
            }
        } catch (e) {
            rec.status = S.stFailed;
            rec.message = e.toString();
            try {
                if (rec.prop.expression !== rec.before) rec.prop.expression = rec.before;
            } catch (e2) {}
        } finally {
            try { if (wasLocked) layer.locked = true; } catch (e3) {}
        }
    }

    function applyRecords(records) {
        var prog = createProgress(S.applying, records.length);
        app.beginUndoGroup(S.undoName);
        try {
            for (var i = 0; i < records.length; i++) {
                prog.step(i, records[i].compName);
                applyRecord(records[i]);
            }
        } finally {
            app.endUndoGroup();
            prog.close();
        }
    }

    function summarize(records) {
        var ok = 0, reverted = 0, failed = 0, skipped = 0, occ = 0;
        for (var i = 0; i < records.length; i++) {
            var st = records[i].status;
            if (st === S.stChanged || st === S.stChangedStillErr) { ok++; occ += records[i].count; }
            else if (st === S.stReverted) reverted++;
            else if (st === S.stFailed) failed++;
            else skipped++;
        }
        return {
            text: S.summary(occ, ok, reverted, failed, skipped),
            hasProblems: (reverted + failed + skipped) > 0
        };
    }

    //-------------------------------------------------
    // Dialogos (lista + antes/depois)
    //-------------------------------------------------
    function selectedIndices(lb) {
        var s = lb.selection;
        var out = [];
        if (!s) return out;
        if (s.index !== undefined) return [s.index];
        for (var i = 0; i < s.length; i++) out.push(s[i].index);
        return out;
    }

    function firstSelected(lb) {
        var idx = selectedIndices(lb);
        return idx.length ? idx[0] : -1;
    }

    function addDetailPanes(parent) {
        var g = parent.add("group");
        g.orientation = "row";
        g.alignment = ["fill", "fill"];
        g.alignChildren = ["fill", "fill"];
        var pB = g.add("panel", undefined, S.before);
        pB.alignChildren = ["fill", "fill"];
        var eB = pB.add("edittext", undefined, "", { multiline: true, readonly: true, scrollable: true });
        eB.preferredSize = [380, 130];
        var pA = g.add("panel", undefined, S.after);
        pA.alignChildren = ["fill", "fill"];
        var eA = pA.add("edittext", undefined, "", { multiline: true, readonly: true, scrollable: true });
        eA.preferredSize = [380, 130];
        return { before: eB, after: eA };
    }

    // Mostra a pre-visualizacao. Retorna a lista de registros a aplicar, ou null.
    function showPreview(records) {
        var total = 0;
        for (var i = 0; i < records.length; i++) total += records[i].count;

        var dlg = new Window("dialog", S.resultsTitle, undefined, { resizeable: true });
        dlg.orientation = "column";
        dlg.alignChildren = ["fill", "fill"];

        var head = dlg.add("statictext", undefined, S.previewHead(total, records.length));
        head.alignment = ["fill", "top"];

        var lb = dlg.add("listbox", undefined, [], {
            multiselect: true,
            numberOfColumns: 4,
            showHeaders: true,
            columnTitles: [S.colComp, S.colLayer, S.colProp, S.colCount],
            columnWidths: [200, 170, 300, 60]
        });
        lb.preferredSize = [760, 260];
        lb.alignment = ["fill", "fill"];
        for (i = 0; i < records.length; i++) {
            var it = lb.add("item", records[i].compName);
            it.subItems[0].text = records[i].layerName;
            it.subItems[1].text = records[i].path;
            it.subItems[2].text = String(records[i].count);
        }

        var det = addDetailPanes(dlg);

        var btns = dlg.add("group");
        btns.alignment = ["right", "bottom"];
        var bSel = btns.add("button", undefined, S.applySel);
        var bAll = btns.add("button", undefined, S.applyAll);
        var bCancel = btns.add("button", undefined, S.cancel, { name: "cancel" });
        bSel.enabled = false;

        lb.onChange = function () {
            var idx = firstSelected(lb);
            bSel.enabled = idx >= 0;
            det.before.text = idx >= 0 ? records[idx].before : "";
            det.after.text = idx >= 0 ? records[idx].after : "";
        };

        var result = null;
        bSel.onClick = function () {
            var idx = selectedIndices(lb);
            result = [];
            for (var k = 0; k < idx.length; k++) result.push(records[idx[k]]);
            dlg.close(1);
        };
        bAll.onClick = function () { result = records; dlg.close(1); };
        bCancel.onClick = function () { result = null; dlg.close(0); };

        dlg.onResizing = dlg.onResize = function () { this.layout.resize(); };
        if (records.length > 0) { lb.selection = 0; }
        dlg.show();
        return result;
    }

    function reportAsText(rep) {
        var L = [];
        L.push(S.title);
        L.push(S.rpDate + ": " + rep.date);
        L.push(S.rpScope + ": " + rep.scope);
        L.push(S.rpFind + ": " + rep.find);
        L.push(S.rpReplace + ": " + rep.replace);
        L.push(S.rpOptions + ": " + rep.options);
        L.push(S.rpSummary + ": " + rep.summary);
        L.push("");
        for (var i = 0; i < rep.records.length; i++) {
            var r = rep.records[i];
            L.push("============================================================");
            L.push("[" + r.status + "] " + r.compName + " | " + r.layerName + " | " + r.path +
                " (" + r.count + " " + S.rpOcc + ")");
            if (r.message) L.push(S.rpMessage + ": " + r.message);
            L.push("--- " + S.rpBefore + " ---");
            L.push(r.before);
            L.push("--- " + S.rpAfter + " ---");
            L.push(r.after);
        }
        return L.join("\n");
    }

    function saveReport(rep) {
        var f = File.saveDialog(S.saveTxt, S.txtFilter);
        if (!f) return;
        if (!/\.txt$/i.test(f.name)) f = new File(f.fsName + ".txt");
        f.encoding = "UTF-8";
        f.lineFeed = "Windows";
        if (!f.open("w")) {
            alert(S.saveFail, S.title);
            return;
        }
        f.write("\uFEFF" + reportAsText(rep));
        f.close();
    }

    function showReport(rep) {
        if (!rep) { alert(S.noReport, S.title); return; }
        var recs = rep.records;

        var dlg = new Window("dialog", S.reportTitle, undefined, { resizeable: true });
        dlg.orientation = "column";
        dlg.alignChildren = ["fill", "fill"];

        var head = dlg.add("statictext", undefined, rep.summary + "   (" + rep.date + ")");
        head.alignment = ["fill", "top"];

        var lb = dlg.add("listbox", undefined, [], {
            multiselect: false,
            numberOfColumns: 4,
            showHeaders: true,
            columnTitles: [S.colStatus, S.colComp, S.colLayer, S.colProp],
            columnWidths: [200, 180, 150, 230]
        });
        lb.preferredSize = [760, 240];
        lb.alignment = ["fill", "fill"];
        for (var i = 0; i < recs.length; i++) {
            var it = lb.add("item", recs[i].status);
            it.subItems[0].text = recs[i].compName;
            it.subItems[1].text = recs[i].layerName;
            it.subItems[2].text = recs[i].path;
        }

        var msg = dlg.add("statictext", undefined, "", { multiline: true });
        msg.alignment = ["fill", "top"];
        msg.preferredSize.height = 32;

        var det = addDetailPanes(dlg);

        var btns = dlg.add("group");
        btns.alignment = ["right", "bottom"];
        var bSave = btns.add("button", undefined, S.saveTxt);
        var bClose = btns.add("button", undefined, S.close, { name: "ok" });

        lb.onChange = function () {
            var idx = firstSelected(lb);
            msg.text = idx >= 0 && recs[idx].message ? recs[idx].message : "";
            det.before.text = idx >= 0 ? recs[idx].before : "";
            det.after.text = idx >= 0 ? recs[idx].after : "";
        };
        bSave.onClick = function () { saveReport(rep); };
        bClose.onClick = function () { dlg.close(); };

        dlg.onResizing = dlg.onResize = function () { this.layout.resize(); };
        if (recs.length > 0) lb.selection = 0;
        dlg.show();
    }

    //-------------------------------------------------
    // Painel principal
    //-------------------------------------------------
    function buildUI(thisObj) {
        var pal = (thisObj instanceof Panel) ? thisObj : new Window("palette", S.title, undefined, {
            resizeable: true,
            closeButton: true
        });
        if (pal == null) return null;

        pal.orientation = "column";
        pal.alignChildren = ["fill", "top"];
        pal.spacing = 6;
        pal.margins = 10;

        function row(parent) {
            var g = parent.add("group");
            g.orientation = "row";
            g.alignment = ["fill", "top"];
            g.alignChildren = ["left", "center"];
            g.spacing = 6;
            return g;
        }

        var LABEL_W = 95;

        var gFind = row(pal);
        gFind.add("statictext", undefined, S.find).preferredSize.width = LABEL_W;
        var etFind = gFind.add("edittext", undefined, getSetting("find", ""));
        etFind.alignment = ["fill", "center"];
        etFind.characters = 20;

        var gRep = row(pal);
        gRep.add("statictext", undefined, S.replace).preferredSize.width = LABEL_W;
        var etRep = gRep.add("edittext", undefined, getSetting("replace", ""));
        etRep.alignment = ["fill", "center"];
        etRep.characters = 20;

        var gScope = row(pal);
        gScope.add("statictext", undefined, S.scope).preferredSize.width = LABEL_W;
        var ddScope = gScope.add("dropdownlist", undefined, S.scopes);
        ddScope.alignment = ["fill", "center"];
        var savedScope = parseInt(getSetting("scope", "2"), 10);
        ddScope.selection = (savedScope >= 0 && savedScope < S.scopes.length) ? savedScope : 2;

        var gOpts = pal.add("group");
        gOpts.orientation = "row";
        gOpts.alignment = ["fill", "top"];
        gOpts.alignChildren = ["left", "top"];
        var colA = gOpts.add("group");
        colA.orientation = "column";
        colA.alignChildren = ["left", "top"];
        colA.spacing = 2;
        var colB = gOpts.add("group");
        colB.orientation = "column";
        colB.alignChildren = ["left", "top"];
        colB.spacing = 2;

        var cbCase = colA.add("checkbox", undefined, S.matchCase);
        var cbWord = colA.add("checkbox", undefined, S.wholeWord);
        var cbRegex = colA.add("checkbox", undefined, S.regex);
        var cbPre = colB.add("checkbox", undefined, S.precomps);
        var cbPreview = colB.add("checkbox", undefined, S.preview);
        cbCase.value = getSetting("matchCase", "1") === "1";
        cbWord.value = getSetting("wholeWord", "0") === "1";
        cbRegex.value = getSetting("regex", "0") === "1";
        cbPre.value = getSetting("precomps", "0") === "1";
        cbPreview.value = getSetting("preview", "1") === "1";
        cbWord.helpTip = S.tipWholeWord;
        cbPre.helpTip = S.tipPrecomps;

        var gBtns = pal.add("group");
        gBtns.orientation = "row";
        gBtns.alignment = ["fill", "top"];
        gBtns.alignChildren = ["fill", "center"];
        var bFind = gBtns.add("button", undefined, S.btnFind);
        var bReplace = gBtns.add("button", undefined, S.btnReplace);
        var bSwap = gBtns.add("button", undefined, S.btnSwap);
        var bReport = gBtns.add("button", undefined, S.btnReport);
        bSwap.helpTip = S.tipSwap;

        var status = pal.add("statictext", undefined, "", { truncate: "end" });
        status.alignment = ["fill", "top"];
        status.characters = 30;

        var gLang = row(pal);
        gLang.add("statictext", undefined, S.langLabel).preferredSize.width = LABEL_W;
        var ddLang = gLang.add("dropdownlist", undefined, S.langOptions);
        ddLang.alignment = ["fill", "center"];
        var langIdx = 0;
        for (var li = 0; li < LANG_CODES.length; li++) {
            if (LANG_CODES[li] === langSetting) langIdx = li;
        }
        ddLang.selection = langIdx;
        ddLang.onChange = function () {
            if (!ddLang.selection) return;
            var code = LANG_CODES[ddLang.selection.index];
            if (code === langSetting) return;
            langSetting = code;
            setSetting("lang", code);
            var newS = STR[resolveLanguage(code)];
            alert(newS.langChanged, newS.title);
        };

        function updatePrecompsEnabled() {
            var i = ddScope.selection ? ddScope.selection.index : 2;
            // "Todas" ja cobre tudo; "Propriedades selecionadas" nao entra em precomps.
            cbPre.enabled = (i === 1 || i === 2 || i === 3);
        }

        function saveAll() {
            setSetting("find", etFind.text);
            setSetting("replace", etRep.text);
            setSetting("scope", ddScope.selection ? ddScope.selection.index : 2);
            setSetting("matchCase", cbCase.value ? "1" : "0");
            setSetting("wholeWord", cbWord.value ? "1" : "0");
            setSetting("regex", cbRegex.value ? "1" : "0");
            setSetting("precomps", cbPre.value ? "1" : "0");
            setSetting("preview", cbPreview.value ? "1" : "0");
        }

        function optionsText() {
            var o = [];
            if (cbCase.value) o.push(S.matchCase);
            if (cbWord.value) o.push(S.wholeWord);
            if (cbRegex.value) o.push(S.regex);
            if (cbPre.value && cbPre.enabled) o.push(S.precomps);
            return o.length ? o.join(", ") : "-";
        }

        // findOnly: abre sempre a pre-visualizacao (botao Localizar).
        function run(findOnly) {
            saveAll();
            if (etFind.text === "") { alert(S.enterFind, S.title); return; }

            if (!cbRegex.value && looksLikeRegex(etFind.text)) {
                if (confirm(S.looksRegex, false, S.title)) {
                    cbRegex.value = true;
                    saveAll();
                }
            }

            var scopeIndex = ddScope.selection ? ddScope.selection.index : 2;
            var ctx;
            try {
                ctx = buildSearch({
                    find: etFind.text,
                    replace: etRep.text,
                    useRegex: cbRegex.value,
                    matchCase: cbCase.value,
                    wholeWord: cbWord.value,
                    includePrecomps: cbPre.value && cbPre.enabled
                });
            } catch (e) {
                alert(S.badRegex + e.toString(), S.title);
                return;
            }

            var scope = getScopeUnits(scopeIndex);
            if (typeof scope === "string") { alert(scope, S.title); return; }

            // 1) Coleta (nao altera nada)
            var prog = createProgress(S.searching, scope.units.length);
            try {
                for (var i = 0; i < scope.units.length; i++) {
                    prog.step(i, scope.label(scope.units[i]));
                    scope.fn(scope.units[i], ctx);
                }
            } catch (e) {
                prog.close();
                alert(S.error + e.toString() + (e.line ? " (" + S.line + " " + e.line + ")" : ""), S.title);
                return;
            }
            prog.close();

            if (ctx.records.length === 0) {
                status.text = S.nothingFound;
                return;
            }

            // 2) Pre-visualizacao
            var toApply = ctx.records;
            if (findOnly || cbPreview.value) {
                toApply = showPreview(ctx.records);
                if (!toApply || toApply.length === 0) {
                    status.text = S.foundNoChange(ctx.records.length);
                    return;
                }
            }

            // 3) Aplicacao com validacao
            try {
                applyRecords(toApply);
            } catch (e) {
                alert(S.error + e.toString() + (e.line ? " (" + S.line + " " + e.line + ")" : ""), S.title);
            }

            var sum = summarize(toApply);
            var d = new Date();
            lastReport = {
                date: d.toLocaleDateString() + " " + d.toLocaleTimeString(),
                scope: S.scopes[scopeIndex],
                find: etFind.text,
                replace: etRep.text,
                options: optionsText(),
                summary: sum.text,
                records: toApply
            };
            status.text = sum.text;
            writeLn(sum.text);
            if (sum.hasProblems) showReport(lastReport);
        }

        bFind.onClick = function () { run(true); };
        bReplace.onClick = function () { run(false); };
        bSwap.onClick = function () {
            var t = etFind.text;
            etFind.text = etRep.text;
            etRep.text = t;
            saveAll();
        };
        bReport.onClick = function () { showReport(lastReport); };

        etFind.onChange = etRep.onChange = saveAll;
        cbCase.onClick = cbWord.onClick = cbRegex.onClick = cbPre.onClick = cbPreview.onClick = saveAll;
        ddScope.onChange = function () { updatePrecompsEnabled(); saveAll(); };
        updatePrecompsEnabled();

        // Layout responsivo: empilha opcoes e botoes quando o painel fica estreito.
        var isNarrow = null;
        function applyResponsive() {
            var w = pal.size ? pal.size.width : 0;
            var narrow = (w > 0 && w < NARROW_WIDTH);
            if (narrow !== isNarrow) {
                isNarrow = narrow;
                gOpts.orientation = narrow ? "column" : "row";
                gBtns.orientation = narrow ? "column" : "row";
                pal.layout.layout(true);
            }
            pal.layout.resize();
        }
        pal.onResizing = pal.onResize = applyResponsive;

        pal.layout.layout(true);
        applyResponsive();
        return pal;
    }

    var pal = buildUI(thisObj);
    if (pal == null) {
        alert(S.uiFail, S.title);
    } else if (pal instanceof Window) {
        pal.center();
        pal.show();
    }

})(this);
