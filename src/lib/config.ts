'use strict';
import * as vscode from 'vscode';
import * as path from 'path';
import { getRootWorkspacePath } from './utils';

interface ApexRootDirectory {
  mode: 'off' | 'automatic' | 'custom';
  customValue?: string;
}

export class Config {
  private _rulesetPath!: string;
  public workspaceRootPath!: string;
  public rulesets!: string[];
  public pmdBinPath!: string;
  public priorityErrorThreshold!: number;
  public priorityWarnThreshold!: number;
  public runOnFileOpen!: boolean;
  public runOnFileSave!: boolean;
  public runOnFileChange!: boolean;
  public onFileChangeDebounce!: number;
  public enableCache!: boolean;
  public additionalClassPaths!: string[];
  public commandBufferSize!: number;
  public jrePath!: string;
  public apexRootDirectory!: ApexRootDirectory;
  public enableDebugOutput!: boolean;

  private _ctx!: vscode.ExtensionContext;

  public constructor(ctx?: vscode.ExtensionContext) {
    if (ctx) {
      this._ctx = ctx;
      this.init();
    } else {
      const isTest = global['test'] !== undefined;
      if (!isTest) {
        throw new Error('VSCode ApexPMD missing configuration');
      }
      this.readConfig();
    }
  }

  private readConfig() {
    const config = vscode.workspace.getConfiguration('apexPMD');
    // deprecated setting is left for backward compatibility
    this._rulesetPath = config.get('rulesetPath', '');
    this.workspaceRootPath = getRootWorkspacePath();
    this.rulesets = config.get('rulesets', []);
    this.pmdBinPath = config.get('pmdBinPath', '');
    this.priorityErrorThreshold = config.get('priorityErrorThreshold', 1);
    this.priorityWarnThreshold = config.get('priorityWarnThreshold', 3);
    this.runOnFileOpen = config.get('runOnFileOpen', false);
    this.runOnFileSave = config.get('runOnFileSave', true);
    this.runOnFileChange = config.get('runOnFileChange', false);
    this.onFileChangeDebounce = config.get('onFileChangeDebounce', 3000);
    this.enableCache = config.get('enableCache', false);
    this.additionalClassPaths = config.get('additionalClassPaths', []);
    this.commandBufferSize = config.get('commandBufferSize', 64);
    this.jrePath = config.get('jrePath', '');
    this.apexRootDirectory = config.get('apexRootDirectory', { mode: 'off' });
    this.enableDebugOutput = config.get('enableDebugOutput', false);
  }

  public init() {
    this.readConfig();
    this.resolvePaths();
  }

  private resolvePaths() {
    if (!this.rulesets) {
      this.rulesets = [];
    }

    if (this.rulesets.length) {
      this.rulesets = this.rulesets.map((p) => {
        let res = p;
        if ('default' === res.toLowerCase()) {
          res = this._ctx.asAbsolutePath(path.join('rulesets', 'apex_ruleset.xml'));
        } else if (!path.isAbsolute(res) && this.workspaceRootPath) {
          res = path.join(this.workspaceRootPath, res);
        }
        return res;
      });
    }

    if (!this._rulesetPath && !this.rulesets.length) {
      this._rulesetPath = this._ctx.asAbsolutePath(path.join('rulesets', 'apex_ruleset.xml'));
    } else if (this._rulesetPath && !path.isAbsolute(this._rulesetPath) && this.workspaceRootPath) {
      //convert relative path to absolute
      this._rulesetPath = path.join(this.workspaceRootPath, this._rulesetPath);
    }

    if (this._rulesetPath) {
      this.rulesets.push(this._rulesetPath);
    }

    if (!this.pmdBinPath) {
      this.pmdBinPath = this._ctx.asAbsolutePath(path.join('bin', 'pmd'));
    }

    if (this.pmdBinPath && !path.isAbsolute(this.pmdBinPath) && this.workspaceRootPath) {
      this.pmdBinPath = path.join(this.workspaceRootPath, this.pmdBinPath);
    }

    if (this.jrePath && !path.isAbsolute(this.jrePath) && this.workspaceRootPath) {
      this.jrePath = path.join(this.workspaceRootPath, this.jrePath);
    }

    if (!this.additionalClassPaths) {
      this.additionalClassPaths = [];
    }

    if (this.additionalClassPaths.length) {
      this.additionalClassPaths = this.additionalClassPaths.map((unresolvedPath) => {
        let resolvedPath = unresolvedPath;
        if (!path.isAbsolute(unresolvedPath) && this.workspaceRootPath) {
          resolvedPath = path.join(this.workspaceRootPath, unresolvedPath);
        }
        return resolvedPath;
      });
    }
  }
}
