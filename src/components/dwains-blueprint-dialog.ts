import { mdiArrowDown, mdiArrowLeft, mdiArrowUp, mdiClose, mdiDelete } from "@mdi/js";
import { css, html, LitElement, nothing } from "lit";
import { customElement, property, state } from "lit/decorators.js";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import type { HomeAssistant } from "../types/home-assistant";
import type { BlueprintPage } from "../types/strategy";
import { fireEvent } from "./utils/fire-event";
import { ddLang, ddLocalize } from "../utils/localize";
import { BlueprintSourceError, fetchBlueprint } from "../utils/blueprint-source";
import { closeDialogThenNavigate } from "../utils/dialog-history";
import {
  blueprintText,
  isReplacementBlueprint,
  parseBlueprintYaml,
  resolveBlueprintCard,
  collectCustomCardTypes,
  defaultValues,
  validateBlueprintValues,
  type BlueprintInput,
  type BlueprintListRow,
  type ParsedBlueprint,
} from "../utils/blueprints";

export interface BlueprintDialogParams {
  /** Bestaande pagina om te bewerken (leeg = nieuwe blueprint importeren) */
  page?: BlueprintPage;
  /** Callback met de resulterende pagina */
  onSave: (page: BlueprintPage) => void;
  /** A blueprint that replaces cards was chosen instead of a page. */
  onReplacement?: (blueprint: { text: string; source: string }) => void;
}

/** Eén item uit de blueprints.json-galerij. */
interface GalleryItem {
  name: string;
  description?: string;
  type?: string;
  author?: string;
  version?: string;
  url: string;
  image?: string;
  custom_cards?: string[];
}

interface CheckUpdateOptions {
  silentIfCurrent?: boolean;
}

// Standaard-galerij (blueprints.json) op GitHub. Zet hier je eigen repo-URL.
const GALLERY_URL =
  "https://raw.githubusercontent.com/dwainscheeren/dwains-dashboard-blueprints/main/blueprints.json";

@customElement("dwains-dashboard-next-blueprint-dialog")
export class DwainsBlueprintDialog extends LitElement {
  @property({ attribute: false }) public hass!: HomeAssistant;

  private _t = (key: string, vars?: Record<string, string | number>) =>
    ddLocalize(this.hass, key, vars);

  private get _lang(): string {
    return ddLang(this.hass);
  }

  @state() private _params?: BlueprintDialogParams;
  @state() private _mode: "paste" | "url" | "gallery" = "paste";
  @state() private _gallery?: GalleryItem[];
  @state() private _galleryLoading = false;
  @state() private _galleryError = "";
  @state() private _gallerySearch = "";
  @state() private _yamlText = "";
  @state() private _url = "";
  @state() private _loadingUrl = false;
  @state() private _error = "";

  @state() private _parsed?: ParsedBlueprint;
  @state() private _values: Record<string, any> = {};
  @state() private _pageName = "";
  @state() private _pageIcon = "mdi:puzzle";

  // Bron-URL + bewerk-extra's
  @state() private _source = "";
  @state() private _editYaml = false;
  @state() private _checking = false;
  @state() private _updateMsg = "";
  @state() private _update?: ParsedBlueprint;

  public showDialog(params: BlueprintDialogParams): void {
    this._params = params;
    this._error = "";
    this._loadingUrl = false;
    this._editYaml = false;
    this._checking = false;
    this._updateMsg = "";
    this._update = undefined;
    if (params.page) {
      // Bewerken: parse de opgeslagen blueprint en vul de waarden in.
      this._source = params.page.source || "";
      try {
        const parsed = parseBlueprintYaml(params.page.blueprint);
        this._parsed = parsed;
        this._values = { ...defaultValues(parsed.meta), ...(params.page.inputs || {}) };
        this._pageName = params.page.name;
        this._pageIcon = params.page.icon || "mdi:puzzle";
        this._yamlText = params.page.blueprint;
        this._queueUpdateCheck();
      } catch (e: any) {
        this._error = String(e?.message || e);
        this._parsed = undefined;
      }
    } else {
      this._mode = "gallery";
      this._gallerySearch = "";
      this._yamlText = "";
      this._url = "";
      this._source = "";
      this._parsed = undefined;
      this._values = {};
      this._pageName = "";
      this._pageIcon = "mdi:puzzle";
      this._loadGallery();
    }
  }

  public closeDialog(): void {
    this._params = undefined;
    this._parsed = undefined;
    this._yamlText = "";
    this._url = "";
    this._error = "";
    this._values = {};
    fireEvent(this, "dialog-closed", { dialog: "dwains-dashboard-next-blueprint-dialog" });
  }

  // ---- Stap 1: bron inlezen -------------------------------------------------

  private _parseFromText(): void {
    this._error = "";
    try {
      const parsed = parseBlueprintYaml(this._yamlText);
      this._applyParsed(parsed);
    } catch (e: any) {
      this._error = String(e?.message || e);
    }
  }

  private _applyParsed(parsed: ParsedBlueprint): void {
    const onReplacement = this._params?.onReplacement;
    if (onReplacement && isReplacementBlueprint(parsed)) {
      // It replaces cards instead of adding a page: choose what it replaces.
      const source = this._source;
      closeDialogThenNavigate(this.localName, () => this.closeDialog(), () => onReplacement({ text: parsed.raw, source }));
      return;
    }
    this._parsed = parsed;
    this._values = { ...defaultValues(parsed.meta), ...this._suggestedValues(parsed) };
    this._pageName = blueprintText(parsed.meta, "name", this._lang) || this._t("blueprint.new_page");
    this._pageIcon = parsed.meta.icon || "mdi:puzzle";
  }

  // Preselect suggest_entity for entity pickers when that entity exists. A
  // suggestion without a domain uses the input's entity_domain.
  private _suggestedValues(parsed: ParsedBlueprint): Record<string, any> {
    const suggestions: Record<string, any> = {};
    const states = this.hass?.states || {};
    for (const [key, def] of Object.entries(parsed.meta.input || {})) {
      if (def.type !== "entity-picker" || !def.suggest_entity) continue;
      const entityId =
        def.suggest_entity.includes(".") || !def.entity_domain
          ? def.suggest_entity
          : `${def.entity_domain}.${def.suggest_entity}`;
      if (def.entity_domain && !entityId.startsWith(`${def.entity_domain}.`)) continue;
      if (states[entityId]) suggestions[key] = entityId;
    }
    return suggestions;
  }

  // Behoud ingevulde waarden voor velden die in de nieuwe blueprint nog bestaan.
  private _mergeValues(newParsed: ParsedBlueprint): Record<string, any> {
    const merged = defaultValues(newParsed.meta);
    const keys = Object.keys(newParsed.meta.input || {});
    for (const key of keys) {
      if (this._values[key] !== undefined && this._values[key] !== "") {
        merged[key] = this._values[key];
      }
    }
    return merged;
  }

  private _toggleYamlEdit(): void {
    this._error = "";
    this._editYaml = !this._editYaml;
  }

  // Pas de (handmatig bewerkte) YAML toe en herbouw het formulier.
  private _applyYamlEdit(): void {
    this._error = "";
    try {
      const parsed = parseBlueprintYaml(this._yamlText);
      this._values = this._mergeValues(parsed);
      this._parsed = parsed;
      this._editYaml = false;
      this._queueUpdateCheck();
    } catch (e: any) {
      this._error = String(e?.message || e);
    }
  }

  private _queueUpdateCheck(): void {
    if (!this._parsed) return;
    void this._checkUpdate({ silentIfCurrent: true });
  }

  // Haal de blueprint opnieuw op van de bron-URL en vergelijk de versie.
  private async _checkUpdate(options: CheckUpdateOptions = {}): Promise<void> {
    this._error = "";
    this._updateMsg = "";
    this._update = undefined;
    this._checking = true;
    try {
      const source = this._source || (await this._resolveSourceFromGallery());
      if (!source) {
        if (!options.silentIfCurrent) {
          this._updateMsg = this._t("blueprint.source_missing");
        }
        return;
      }
      const { text } = await fetchBlueprint(source);
      if (source !== this._source) return;
      const parsed = parseBlueprintYaml(text);
      const newV = parsed.meta.version || "";
      const curV = this._parsed?.meta.version || "";
      if (newV && (!curV || this._compareVersions(newV, curV) > 0)) {
        this._update = parsed;
        this._updateMsg = this._t("blueprint.update_available", {
          new: newV,
          current: curV || "?",
        });
      } else if (!options.silentIfCurrent) {
        this._updateMsg = this._t("blueprint.up_to_date", { version: curV || newV || "?" });
      }
    } catch (e: any) {
      this._error = this._sourceErrorText(e);
    } finally {
      this._checking = false;
    }
  }

  private async _resolveSourceFromGallery(): Promise<string> {
    if (!this._parsed) return "";
    await this._loadGallery();
    const match = this._matchGalleryItem();
    if (!match) return "";
    this._source = match.url;
    return match.url;
  }

  private _matchGalleryItem(): GalleryItem | undefined {
    if (!this._parsed || !this._gallery) return undefined;
    const blueprintName = this._normalizeBlueprintName(this._parsed.meta.name);
    const blueprintType = (this._parsed.meta.type || "page").toLowerCase();
    const sameName = this._gallery.filter(
      (item) => this._normalizeBlueprintName(item.name) === blueprintName
    );
    return (
      sameName.find((item) => (item.type || "page").toLowerCase() === blueprintType) ||
      sameName[0]
    );
  }

  private _normalizeBlueprintName(name: string): string {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, "");
  }

  private _compareVersions(a: string, b: string): number {
    const left = this._versionParts(a);
    const right = this._versionParts(b);
    const length = Math.max(left.length, right.length);
    for (let i = 0; i < length; i++) {
      const av = left[i] ?? 0;
      const bv = right[i] ?? 0;
      if (typeof av === "number" && typeof bv === "number") {
        if (av !== bv) return av > bv ? 1 : -1;
        continue;
      }
      const as = String(av);
      const bs = String(bv);
      if (as !== bs) return as > bs ? 1 : -1;
    }
    return 0;
  }

  private _versionParts(version: string): Array<number | string> {
    return version
      .trim()
      .split(/[^0-9A-Za-z]+/)
      .filter(Boolean)
      .map((part) => (/^\d+$/.test(part) ? Number(part) : part.toLowerCase()));
  }

  // Pas de opgehaalde nieuwere versie toe (met behoud van ingevulde waarden).
  private _applyUpdate(): void {
    if (!this._update) return;
    this._values = this._mergeValues(this._update);
    this._parsed = this._update;
    this._yamlText = this._update.raw;
    this._update = undefined;
    this._updateMsg = "";
  }

  private async _loadFromUrl(): Promise<void> {
    this._error = "";
    this._loadingUrl = true;
    try {
      const { text } = await fetchBlueprint(this._url);
      this._yamlText = text;
      this._source = this._url.trim();
      this._applyParsed(parseBlueprintYaml(text));
    } catch (e: any) {
      this._error = this._sourceErrorText(e);
    } finally {
      this._loadingUrl = false;
    }
  }

  private _sourceErrorText(e: any): string {
    if (e instanceof BlueprintSourceError) {
      return e.code === "invalid_url"
        ? this._t("blueprint.invalid_url")
        : this._t("blueprint.load_failed", { error: this._t("blueprint.fetch_failed", { status: e.status }) });
    }
    return this._t("blueprint.load_failed", { error: String(e?.message || e) });
  }

  // ---- Galerij (blueprints.json) -------------------------------------------

  private async _loadGallery(): Promise<void> {
    if (this._gallery || this._galleryLoading) return;
    this._galleryLoading = true;
    this._galleryError = "";
    try {
      const resp = await fetch(GALLERY_URL, { redirect: "follow" });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      const list: any[] = Array.isArray(data) ? data : data?.blueprints || [];
      // Replace-card blueprints are assigned in the replacement manager.
      this._gallery = list
        .filter((b) => b && b.url && b.name && String(b.type || "page").toLowerCase() === "page")
        .map((b) => ({
          name: String(b.name),
          description: b.description ? String(b.description) : undefined,
          type: b.type ? String(b.type) : undefined,
          author: b.author ? String(b.author) : undefined,
          version: b.version != null ? String(b.version) : undefined,
          url: String(b.url),
          image: b.image ? String(b.image) : undefined,
          custom_cards: Array.isArray(b.custom_cards) ? b.custom_cards.map(String) : undefined,
        }));
    } catch (e: any) {
      this._galleryError = this._t("blueprint.gallery_failed", {
        error: String(e?.message || e),
      });
    } finally {
      this._galleryLoading = false;
    }
  }

  private _filteredGallery(): GalleryItem[] {
    const query = this._gallerySearch.trim().toLowerCase();
    const gallery = this._gallery || [];
    if (!query) return gallery;
    return gallery.filter((item) =>
      [item.name, item.description, item.author, ...(item.custom_cards || [])]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(query)
    );
  }

  private _pickGalleryItem(item: GalleryItem): void {
    this._url = item.url;
    this._loadFromUrl();
  }

  private _showGallery = (): void => {
    this._mode = "gallery";
    this._loadGallery();
  };

  private _renderGallery() {
    const items = this._filteredGallery();
    const searchLabel = this._t("blueprint.gallery_search");
    return html`
      <p class="hint">${this._t("blueprint.gallery_hint")}</p>
      <label class="gallery-search">
        <ha-icon icon="mdi:magnify"></ha-icon>
        <input
          type="search"
          aria-label=${searchLabel}
          placeholder=${searchLabel}
          .value=${this._gallerySearch}
          @input=${(e: Event) => (this._gallerySearch = (e.target as HTMLInputElement).value)}
        />
      </label>
      ${this._galleryError ? html`<div class="error">${this._galleryError}</div>` : nothing}
      ${this._galleryLoading
        ? html`<div class="hint">${this._t("blueprint.loading")}</div>`
        : nothing}
      ${this._gallery && items.length === 0 && !this._galleryError
        ? html`<div class="hint">${this._t("blueprint.gallery_empty")}</div>`
        : nothing}
      <div class="gallery">
        ${items.map(
          (item) => html`
            <button class="gallery-item" @click=${() => this._pickGalleryItem(item)}>
              ${item.image
                ? html`<img class="gallery-img" src=${item.image} alt="" loading="lazy" />`
                : html`<div class="gallery-img placeholder">
                    <ha-icon icon="mdi:puzzle"></ha-icon>
                  </div>`}
              <div class="gallery-info">
                <div class="gallery-name">${item.name}</div>
                ${item.description
                  ? html`<div class="gallery-desc">${item.description}</div>`
                  : nothing}
                <div class="gallery-tags">
                  ${item.version ? html`<span class="chip">v${item.version}</span>` : nothing}
                  ${item.type ? html`<span class="chip">${item.type}</span>` : nothing}
                  ${item.author ? html`<span class="chip">${item.author}</span>` : nothing}
                </div>
              </div>
            </button>
          `
        )}
      </div>
    `;
  }

  // ---- Stap 2: formulier + opslaan -----------------------------------------

  private _setValue(key: string, value: any): void {
    this._values = { ...this._values, [key]: value };
  }

  private _missingCustomCards(): string[] {
    if (!this._parsed) return [];
    const needed = new Set<string>([
      ...(this._parsed.meta.custom_cards || []),
      ...collectCustomCardTypes(this._parsed.card),
    ]);
    // dwains-flexbox-card leveren we zelf mee.
    needed.delete("dwains-flexbox-card");
    const missing: string[] = [];
    needed.forEach((name) => {
      const tag = name.startsWith("custom:") ? name.slice(7) : name;
      if (!customElements.get(tag)) missing.push(tag);
    });
    return missing;
  }

  private _slug(s: string): string {
    return (
      s
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 40) || "pagina"
    );
  }

  private _inputLabel(key: string, def?: BlueprintInput): string {
    return (def && blueprintText(def, "name", this._lang)) || key;
  }

  private _showError(message: string): void {
    this._error = message;
    void this.updateComplete.then(() =>
      this.renderRoot.querySelector(".content > .error")?.scrollIntoView({ block: "nearest" })
    );
  }

  private _save(): void {
    if (!this._parsed || !this._params) return;
    const problem = validateBlueprintValues(this._parsed.meta, this._values);
    if (problem) {
      const name = this._inputLabel(problem.key, this._parsed.meta.input?.[problem.key]);
      this._showError(
        problem.code === "select_entity_first"
          ? this._t("blueprint.select_entity_first", { name })
          : this._t("blueprint.complete_entry_required", { name })
      );
      return;
    }
    let card: any;
    try {
      card = resolveBlueprintCard(this._parsed.card, this._parsed.meta, this._values);
    } catch (e: any) {
      this._error = this._t("blueprint.fill_failed", {
        error: String(e?.message || e),
      });
      return;
    }
    const id =
      this._params.page?.id || `${this._slug(this._pageName)}-${Date.now().toString(36)}`;
    const page: BlueprintPage = {
      id,
      name: this._pageName.trim() || this._parsed.meta.name || this._t("blueprint.page_fallback"),
      icon: this._pageIcon || "mdi:puzzle",
      blueprint: this._parsed.raw,
      source: this._source || undefined,
      inputs: { ...this._values },
      card,
    };
    this._params.onSave(page);
    this.closeDialog();
  }

  // ---- Render ---------------------------------------------------------------

  protected render() {
    if (!this._params) return nothing;
    const editing = !!this._params.page;
    const title = this._parsed
      ? editing
        ? this._t("blueprint.title_edit")
        : this._t("blueprint.title_setup")
      : this._t("blueprint.title_add");
    const showBack = !!this._parsed && !editing;

    return html`
      <ha-dialog open @closed=${this.closeDialog} .heading=${title} hideActions>
        <ha-dialog-header slot="header">
          <ha-icon-button
            slot="navigationIcon"
            .path=${showBack ? mdiArrowLeft : mdiClose}
            .label=${this._t("common.close")}
            @click=${showBack ? this._backToSource : this.closeDialog}
          ></ha-icon-button>
          <span slot="title">${title}</span>
        </ha-dialog-header>

        <div class="content">
          ${this._error ? html`<div class="error" role="alert">${this._error}</div>` : nothing}
          ${this._parsed ? this._renderForm() : this._renderSource()}
        </div>
      </ha-dialog>
    `;
  }

  private _backToSource = (): void => {
    this._parsed = undefined;
    this._error = "";
  };

  private _renderSource() {
    return html`
      <div class="tabs">
        <button
          class="tab ${this._mode === "gallery" ? "active" : ""}"
          @click=${this._showGallery}
        >
          <ha-icon icon="mdi:view-grid-outline"></ha-icon> ${this._t("blueprint.tab_gallery")}
        </button>
        <button
          class="tab ${this._mode === "url" ? "active" : ""}"
          @click=${() => (this._mode = "url")}
        >
          <ha-icon icon="mdi:link-variant"></ha-icon> ${this._t("blueprint.tab_url")}
        </button>
        <button
          class="tab ${this._mode === "paste" ? "active" : ""}"
          @click=${() => (this._mode = "paste")}
        >
          <ha-icon icon="mdi:content-paste"></ha-icon> ${this._t("blueprint.tab_paste")}
        </button>
      </div>

      ${this._params?.onReplacement && this._mode !== "gallery"
        ? html`<p class="hint">${this._t("blueprint.replacement_hint")}</p>`
        : nothing}
      ${this._mode === "gallery"
        ? this._renderGallery()
        : this._mode === "paste"
        ? html`
            <p class="hint">${this._t("blueprint.paste_hint")}</p>
            <textarea
              class="dd-yaml"
              spellcheck="false"
              placeholder="blueprint:&#10;  name: ...&#10;  type: page&#10;  input:&#10;    ...&#10;card:&#10;  type: ..."
              .value=${this._yamlText}
              @input=${(e: any) => (this._yamlText = e.target.value)}
            ></textarea>
            <div class="actions">
              <ha-button
                appearance="accent"
                ?disabled=${!this._yamlText.trim()}
                @click=${this._parseFromText}
                >${this._t("common.next")}</ha-button
              >
            </div>
          `
        : html`
            <p class="hint">${unsafeHTML(this._t("blueprint.url_hint_html"))}</p>
            <input
              class="dd-input"
              type="url"
              placeholder="https://github.com/.../page-blueprints/Birthdays"
              .value=${this._url}
              @input=${(e: any) => (this._url = e.target.value)}
            />
            <div class="actions">
              <ha-button
                appearance="accent"
                ?disabled=${!this._url.trim() || this._loadingUrl}
                @click=${this._loadFromUrl}
              >
                ${this._loadingUrl ? this._t("blueprint.loading") : this._t("blueprint.fetch")}
              </ha-button>
            </div>
          `}
    `;
  }

  private _renderForm() {
    const meta = this._parsed!.meta;
    const inputs = meta.input || {};
    const keys = Object.keys(inputs);
    const missing = this._missingCustomCards();
    const description = blueprintText(meta, "description", this._lang);

    return html`
      <div class="meta">
        <div class="meta-title">${blueprintText(meta, "name", this._lang)}</div>
        ${description ? html`<div class="meta-desc">${description}</div>` : nothing}
        <div class="meta-tags">
          ${meta.version ? html`<span class="chip">v${meta.version}</span>` : nothing}
          ${meta.author ? html`<span class="chip">${meta.author}</span>` : nothing}
          ${(meta.custom_cards || []).map(
            (c) => html`<span class="chip card">${c}</span>`
          )}
        </div>
      </div>

      ${missing.length
        ? html`
            <div class="warn">
              <ha-icon icon="mdi:alert"></ha-icon>
              <div>
                ${this._t("blueprint.missing_cards", { cards: missing.join(", ") })}
              </div>
            </div>
          `
        : nothing}

      ${this._params?.page || this._source ? this._renderEditTools() : nothing}
      ${this._renderUpdateBanner()}

      ${this._editYaml ? this._renderYamlEditor() : this._renderFields(keys, inputs)}
    `;
  }

  // Knoppenbalk bij het bewerken of wanneer een blueprint een bron-URL heeft.
  private _renderEditTools() {
    return html`
      <div class="edit-tools">
        ${this._params?.page
          ? html`
              <ha-button appearance="plain" size="s" @click=${this._toggleYamlEdit}>
                <ha-icon icon="mdi:code-braces"></ha-icon>
                ${this._editYaml ? this._t("blueprint.settings") : this._t("blueprint.edit_yaml")}
              </ha-button>
            `
          : nothing}
        ${this._parsed
          ? html`
              <ha-button
                appearance="plain"
                size="s"
                ?disabled=${this._checking}
                @click=${() => this._checkUpdate()}
              >
                <ha-icon icon="mdi:cloud-download-outline"></ha-icon>
                ${this._checking ? this._t("blueprint.checking") : this._t("blueprint.check_update")}
              </ha-button>
            `
          : nothing}
      </div>
    `;
  }

  private _renderUpdateBanner() {
    return html`
      ${this._updateMsg
        ? html`
            <div class="update-banner">
              <span>${this._updateMsg}</span>
              ${this._update
                ? html`<ha-button appearance="accent" size="s" @click=${this._applyUpdate}
                    >${this._t("blueprint.update")}</ha-button
                  >`
                : nothing}
            </div>
          `
        : nothing}
    `;
  }

  private _renderYamlEditor() {
    return html`
      <textarea
        class="dd-yaml"
        spellcheck="false"
        .value=${this._yamlText}
        @input=${(e: any) => (this._yamlText = e.target.value)}
      ></textarea>
      <div class="actions">
        <ha-button appearance="plain" @click=${this._toggleYamlEdit}>${this._t("common.back")}</ha-button>
        <ha-button appearance="accent" @click=${this._applyYamlEdit}>${this._t("blueprint.apply")}</ha-button>
      </div>
    `;
  }

  private _renderFields(keys: string[], inputs: Record<string, any>) {
    return html`
      <div class="field">
        <label>${this._t("blueprint.page_name")}</label>
        <input
          class="dd-input"
          .value=${this._pageName}
          @input=${(e: any) => (this._pageName = e.target.value)}
        />
      </div>
      <div class="field">
        <label>${this._t("blueprint.sidebar_icon")}</label>
        <ha-icon-picker
          .hass=${this.hass}
          .value=${this._pageIcon}
          @value-changed=${(e: any) => (this._pageIcon = e.detail.value)}
        ></ha-icon-picker>
      </div>

      ${keys.length
        ? html`<div class="section-label">${this._t("blueprint.settings")}</div>`
        : html`<p class="hint">${this._t("blueprint.no_fields")}</p>`}
      ${keys.map((key) => this._renderField(key, inputs[key]))}

      <div class="actions">
        <ha-button appearance="plain" @click=${this._backToSource}>${this._t("common.back")}</ha-button>
        <ha-button appearance="accent" @click=${this._save}>
          ${this._params?.page ? this._t("common.save") : this._t("common.add")}
        </ha-button>
      </div>
    `;
  }

  private _renderField(key: string, def: BlueprintInput) {
    const value = this._values[key];
    const label = this._inputLabel(key, def);
    const description = blueprintText(def, "description", this._lang);
    const type = def.type || "text-field";

    let control;
    switch (type) {
      case "entity-list":
        control = this._renderEntityList(key, def, label);
        break;
      case "entity-picker":
        control = html`
          <ha-entity-picker
            .hass=${this.hass}
            .value=${value || ""}
            .includeDomains=${def.entity_domain ? [def.entity_domain] : undefined}
            allow-custom-entity
            @value-changed=${(e: any) => this._setValue(key, e.detail.value)}
          ></ha-entity-picker>
        `;
        break;
      case "icon-picker":
        control = html`
          <ha-icon-picker
            .hass=${this.hass}
            .value=${value || ""}
            @value-changed=${(e: any) => this._setValue(key, e.detail.value)}
          ></ha-icon-picker>
        `;
        break;
      case "area-picker":
        control = html`
          <ha-area-picker
            .hass=${this.hass}
            .value=${value || ""}
            @value-changed=${(e: any) => this._setValue(key, e.detail.value)}
          ></ha-area-picker>
        `;
        break;
      case "boolean":
        control = html`
          <ha-switch
            .checked=${!!value}
            @change=${(e: any) => this._setValue(key, e.target.checked)}
          ></ha-switch>
        `;
        break;
      case "number":
        control = html`
          <input
            class="dd-input"
            type="number"
            .value=${value ?? ""}
            @input=${(e: any) => this._setValue(key, e.target.value)}
          />
        `;
        break;
      default:
        control = html`
          <input
            class="dd-input"
            .value=${value ?? ""}
            @input=${(e: any) => this._setValue(key, e.target.value)}
          />
        `;
    }

    return html`
      <div class="field">
        <label>${label}</label>
        ${description ? html`<div class="field-desc">${description}</div>` : nothing}
        ${control}
      </div>
    `;
  }

  // ---- Entity list ----------------------------------------------------------

  private _listRows(key: string): BlueprintListRow[] {
    const value = this._values[key];
    return Array.isArray(value) ? value : [];
  }

  private _updateRow(key: string, index: number, field: string, value: string): void {
    const rows = this._listRows(key).map((row) => ({ ...row }));
    const row = rows[index];
    if (!row) return;
    row[field] = value;
    // Name a new row after the chosen entity.
    if (field === "entity" && value && !String(row.name || "").trim()) {
      row.name =
        this.hass?.states?.[value]?.attributes?.friendly_name ||
        (value.split(".")[1] || value).replace(/_/g, " ");
    }
    this._setValue(key, rows);
  }

  private _addRow(key: string): void {
    this._setValue(key, [...this._listRows(key), { name: "", entity: "", icon: "" }]);
    this._focusAfterRender(`[data-list="${CSS.escape(key)}"] .entity-row:last-of-type .entity-row-name`);
  }

  private _removeRow(key: string, index: number): void {
    this._setValue(key, this._listRows(key).filter((_, i) => i !== index));
    this._focusAfterRender(`[data-list="${CSS.escape(key)}"] .entity-list-add`);
  }

  private _moveRow(key: string, index: number, direction: -1 | 1): void {
    const rows = [...this._listRows(key)];
    const target = index + direction;
    if (target < 0 || target >= rows.length) return;
    [rows[index], rows[target]] = [rows[target]!, rows[index]!];
    this._setValue(key, rows);
  }

  private _focusAfterRender(selector: string): void {
    void this.updateComplete.then(() =>
      (this.renderRoot.querySelector(selector) as HTMLElement | null)?.focus()
    );
  }

  private _renderEntityList(key: string, def: BlueprintInput, label: string) {
    const rows = this._listRows(key);
    const optional = this._t("settings.optional");
    // Only ask for an image when the template uses one.
    const showImage = !!this._parsed?.raw.includes("$item.image$");
    const addLabel = blueprintText(def, "add_label", this._lang) || this._t("blueprint.add_entry");

    return html`
      <div class="entity-list" role="group" aria-label=${label} data-list=${key}>
        ${rows.length
          ? nothing
          : html`<div class="entity-list-empty">${this._t("blueprint.no_entries")}</div>`}
        ${rows.map(
          (row, index) => html`
            <div
              class="entity-row"
              role="group"
              aria-label=${this._t("blueprint.entry_label", { number: index + 1 })}
            >
              <div class="entity-row-header">
                <input
                  class="dd-input entity-row-name"
                  aria-label=${this._t("blueprint.entry_name")}
                  placeholder=${this._t("blueprint.entry_name")}
                  .value=${String(row.name ?? "")}
                  @input=${(e: Event) =>
                    this._updateRow(key, index, "name", (e.target as HTMLInputElement).value)}
                />
                <ha-icon-button
                  .label=${this._t("settings.move_up")}
                  .path=${mdiArrowUp}
                  .disabled=${index === 0}
                  @click=${() => this._moveRow(key, index, -1)}
                ></ha-icon-button>
                <ha-icon-button
                  .label=${this._t("settings.move_down")}
                  .path=${mdiArrowDown}
                  .disabled=${index === rows.length - 1}
                  @click=${() => this._moveRow(key, index, 1)}
                ></ha-icon-button>
                <ha-icon-button
                  .label=${this._t("blueprint.remove_entry")}
                  .path=${mdiDelete}
                  @click=${() => this._removeRow(key, index)}
                ></ha-icon-button>
              </div>
              <ha-entity-picker
                .hass=${this.hass}
                .label=${this._t("blueprint.entry_entity")}
                .value=${String(row.entity ?? "")}
                .includeDomains=${def.entity_domain ? [def.entity_domain] : undefined}
                allow-custom-entity
                @value-changed=${(e: any) => this._updateRow(key, index, "entity", e.detail.value || "")}
              ></ha-entity-picker>
              <ha-icon-picker
                .hass=${this.hass}
                .label=${`${this._t("blueprint.entry_icon")} (${optional})`}
                .value=${String(row.icon ?? "")}
                .placeholder=${def.default_icon || ""}
                @value-changed=${(e: any) => this._updateRow(key, index, "icon", e.detail.value || "")}
              ></ha-icon-picker>
              ${showImage
                ? html`
                    <label class="entity-row-image">
                      <span>${this._t("blueprint.entry_image")} (${optional})</span>
                      <input
                        class="dd-input"
                        type="text"
                        inputmode="url"
                        placeholder="/local/image.png"
                        .value=${String(row.image ?? "")}
                        @input=${(e: Event) =>
                          this._updateRow(key, index, "image", (e.target as HTMLInputElement).value)}
                      />
                    </label>
                  `
                : nothing}
            </div>
          `
        )}
        <ha-button class="entity-list-add" appearance="outlined" @click=${() => this._addRow(key)}>
          <ha-icon icon="mdi:plus"></ha-icon>
          ${addLabel}
        </ha-button>
      </div>
    `;
  }

  static get styles() {
    return css`
      :host {
        --mdc-dialog-min-width: 90vw;
        --mdc-dialog-max-width: 720px;
      }
      ha-dialog {
        --dialog-content-padding: 0;
      }
      .content {
        padding: 8px 24px 20px;
      }
      .error {
        background: rgba(var(--rgb-error-color, 244, 67, 54), 0.12);
        color: var(--error-color, #f44336);
        border-radius: 8px;
        padding: 10px 12px;
        margin-bottom: 12px;
        font-size: 14px;
        white-space: pre-wrap;
      }
      .warn {
        display: flex;
        gap: 8px;
        align-items: flex-start;
        background: rgba(var(--rgb-warning-color, 255, 152, 0), 0.12);
        color: var(--warning-color, #ff9800);
        border-radius: 8px;
        padding: 10px 12px;
        margin-bottom: 12px;
        font-size: 13px;
      }
      .warn ha-icon {
        flex: 0 0 auto;
      }
      .tabs {
        display: flex;
        gap: 8px;
        margin-bottom: 12px;
      }
      .tab {
        flex: 1;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        padding: 10px;
        border: 1px solid var(--divider-color);
        border-radius: 10px;
        background: var(--card-background-color);
        color: var(--primary-text-color);
        cursor: pointer;
        font-size: 14px;
      }
      .tab.active {
        border-color: var(--primary-color);
        background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.1);
        color: var(--primary-color);
      }
      .tab ha-icon {
        --mdc-icon-size: 18px;
      }
      .hint {
        font-size: 13px;
        color: var(--secondary-text-color);
        margin: 4px 0 10px;
      }
      .dd-yaml {
        width: 100%;
        min-height: 240px;
        box-sizing: border-box;
        resize: vertical;
        font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
        font-size: 13px;
        line-height: 1.5;
        padding: 12px;
        border-radius: 10px;
        border: 1px solid var(--divider-color);
        background: var(--code-editor-background-color, var(--card-background-color));
        color: var(--primary-text-color);
      }
      .dd-input {
        width: 100%;
        box-sizing: border-box;
        padding: 10px 12px;
        border-radius: 10px;
        border: 1px solid var(--divider-color);
        background: var(--card-background-color);
        color: var(--primary-text-color);
        font-size: 14px;
      }
      .dd-input:focus,
      .dd-yaml:focus {
        outline: none;
        border-color: var(--primary-color);
      }
      .meta {
        border: 1px solid var(--divider-color);
        border-radius: 12px;
        padding: 12px 14px;
        margin-bottom: 14px;
      }
      .meta-title {
        font-size: 17px;
        font-weight: 600;
      }
      .meta-desc {
        font-size: 13px;
        color: var(--secondary-text-color);
        margin-top: 4px;
      }
      .meta-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 8px;
      }
      .chip {
        font-size: 12px;
        padding: 2px 8px;
        border-radius: 999px;
        background: var(--secondary-background-color);
        color: var(--secondary-text-color);
      }
      .chip.card {
        background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.12);
        color: var(--primary-color);
      }
      .section-label {
        font-size: 12px;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: var(--secondary-text-color);
        margin: 14px 0 8px;
      }
      .field {
        margin-bottom: 14px;
      }
      .entity-list {
        display: grid;
        gap: 10px;
      }
      .entity-list-empty {
        padding: 12px;
        border: 1px dashed var(--divider-color);
        border-radius: 10px;
        color: var(--secondary-text-color);
        font-size: 13px;
      }
      .entity-row {
        display: grid;
        gap: 10px;
        padding: 12px;
        border: 1px solid var(--divider-color);
        border-radius: 10px;
      }
      .entity-row-header {
        display: flex;
        align-items: center;
        gap: 4px;
      }
      .entity-row-name {
        flex: 1;
        min-width: 0;
        font-weight: 600;
        margin-right: 4px;
      }
      .entity-row-image {
        display: grid;
        gap: 4px;
        font-size: 13px;
        color: var(--secondary-text-color);
      }
      .entity-list-add {
        justify-self: start;
      }
      .entity-list-add ha-icon {
        --mdc-icon-size: 18px;
        margin-right: 4px;
      }
      .field label {
        display: block;
        font-size: 14px;
        font-weight: 500;
        margin-bottom: 4px;
      }
      .field-desc {
        font-size: 12px;
        color: var(--secondary-text-color);
        margin-bottom: 6px;
      }
      ha-entity-picker,
      ha-icon-picker,
      ha-area-picker {
        display: block;
        width: 100%;
      }
      .actions {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        margin-top: 16px;
      }
      .edit-tools {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin: 4px 0 12px;
      }
      .edit-tools ha-icon {
        --mdc-icon-size: 18px;
        margin-right: 4px;
      }
      .update-banner {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        background: rgba(var(--rgb-primary-color, 3, 169, 244), 0.12);
        color: var(--primary-text-color);
        border-radius: 8px;
        padding: 8px 12px;
        margin-bottom: 12px;
        font-size: 13px;
      }
      .gallery-search {
        display: flex;
        align-items: center;
        gap: 10px;
        margin: 0 0 12px;
        padding: 0 12px;
        border: 1px solid var(--divider-color);
        border-radius: 10px;
        background: var(--card-background-color);
      }
      .gallery-search:focus-within {
        border-color: var(--primary-color);
      }
      .gallery-search ha-icon {
        --mdc-icon-size: 20px;
        flex: 0 0 auto;
        color: var(--secondary-text-color);
      }
      .gallery-search input {
        flex: 1;
        min-width: 0;
        height: 42px;
        padding: 0;
        border: 0;
        outline: 0;
        background: transparent;
        color: var(--primary-text-color);
        font: inherit;
        font-size: 14px;
      }
      .gallery {
        display: grid;
        grid-template-columns: 1fr;
        gap: 10px;
      }
      @media (min-width: 560px) {
        .gallery {
          grid-template-columns: 1fr 1fr;
        }
      }
      .gallery-item {
        display: flex;
        flex-direction: column;
        text-align: left;
        border: 1px solid var(--divider-color);
        border-radius: 12px;
        background: var(--card-background-color);
        color: var(--primary-text-color);
        cursor: pointer;
        overflow: hidden;
        padding: 0;
        transition: border-color 0.15s ease, box-shadow 0.15s ease;
      }
      .gallery-item:hover {
        border-color: var(--primary-color);
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.1);
      }
      .gallery-img {
        width: 100%;
        height: 110px;
        object-fit: cover;
        background: var(--secondary-background-color);
      }
      .gallery-img.placeholder {
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .gallery-img.placeholder ha-icon {
        --mdc-icon-size: 40px;
        color: var(--secondary-text-color);
      }
      .gallery-info {
        padding: 10px 12px;
      }
      .gallery-name {
        font-size: 15px;
        font-weight: 600;
      }
      .gallery-desc {
        font-size: 12px;
        color: var(--secondary-text-color);
        margin-top: 2px;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      .gallery-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-top: 8px;
      }
      code {
        background: var(--secondary-background-color);
        padding: 1px 5px;
        border-radius: 4px;
        font-size: 12px;
      }
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "dwains-dashboard-next-blueprint-dialog": DwainsBlueprintDialog;
  }
}
