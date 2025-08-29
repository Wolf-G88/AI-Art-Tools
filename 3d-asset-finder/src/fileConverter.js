const { spawn } = require('child_process');
const fs = require('fs-extra');
const path = require('path');

class FileConverter {
    constructor() {
        this.blenderPath = this.findBlenderExecutable();
        this.supportedFormats = {
            input: ['blend', 'fbx', 'obj', 'dae', '3ds', 'ply', 'stl', 'x3d'],
            output: ['fbx', 'obj', 'dae', 'ply', 'stl', 'x3d', 'gltf', 'glb']
        };
    }

    findBlenderExecutable() {
        // Common Blender installation paths
        const possiblePaths = [
            'C:\\Program Files\\Blender Foundation\\Blender 4.0\\blender.exe',
            'C:\\Program Files\\Blender Foundation\\Blender 3.6\\blender.exe',
            'C:\\Program Files\\Blender Foundation\\Blender\\blender.exe',
            '/usr/bin/blender',
            '/usr/local/bin/blender',
            '/Applications/Blender.app/Contents/MacOS/Blender'
        ];

        for (const blenderPath of possiblePaths) {
            if (fs.existsSync(blenderPath)) {
                return blenderPath;
            }
        }

        // Try to find in PATH
        return 'blender'; // Assumes blender is in PATH
    }

    async convert(inputFilePath, targetFormat, options = {}) {
        try {
            if (!this.isFormatSupported(targetFormat, 'output')) {
                throw new Error(`Target format ${targetFormat} is not supported`);
            }

            const inputFormat = this.getFileFormat(inputFilePath);
            if (!this.isFormatSupported(inputFormat, 'input')) {
                throw new Error(`Input format ${inputFormat} is not supported`);
            }

            // If formats are the same, just copy the file
            if (inputFormat === targetFormat) {
                return inputFilePath;
            }

            const outputFilePath = this.generateOutputPath(inputFilePath, targetFormat);
            
            // Use appropriate conversion method
            if (inputFormat === 'blend' || targetFormat === 'blend') {
                return await this.convertWithBlender(inputFilePath, outputFilePath, targetFormat, options);
            } else {
                return await this.convertWithBlender(inputFilePath, outputFilePath, targetFormat, options);
            }

        } catch (error) {
            console.error('Conversion failed:', error);
            throw error;
        }
    }

    async convertWithBlender(inputPath, outputPath, targetFormat, options) {
        return new Promise((resolve, reject) => {
            // Create a Python script for Blender to execute
            const pythonScript = this.generateBlenderScript(inputPath, outputPath, targetFormat, options);
            const scriptPath = path.join(path.dirname(outputPath), `convert_${Date.now()}.py`);
            
            // Write the script to a temporary file
            fs.writeFileSync(scriptPath, pythonScript);

            const args = [
                '--background',
                '--python', scriptPath
            ];

            const blenderProcess = spawn(this.blenderPath, args, {
                stdio: ['pipe', 'pipe', 'pipe']
            });

            let stdout = '';
            let stderr = '';

            blenderProcess.stdout.on('data', (data) => {
                stdout += data.toString();
            });

            blenderProcess.stderr.on('data', (data) => {
                stderr += data.toString();
            });

            blenderProcess.on('close', (code) => {
                // Clean up script file
                fs.unlink(scriptPath).catch(console.error);

                if (code === 0 && fs.existsSync(outputPath)) {
                    resolve(outputPath);
                } else {
                    reject(new Error(`Blender conversion failed. Code: ${code}, Error: ${stderr}`));
                }
            });

            blenderProcess.on('error', (error) => {
                fs.unlink(scriptPath).catch(console.error);
                reject(new Error(`Failed to start Blender: ${error.message}`));
            });
        });
    }

    generateBlenderScript(inputPath, outputPath, targetFormat, options) {
        const script = `
import bpy
import sys
import os

# Clear existing mesh objects
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)

# Clear existing collections
for collection in bpy.data.collections:
    bpy.data.collections.remove(collection)

try:
    # Import the file
    input_path = r"${inputPath.replace(/\\/g, '\\\\')}"
    output_path = r"${outputPath.replace(/\\/g, '\\\\')}"
    
    print(f"Converting {input_path} to {output_path}")
    
    # Import based on file format
    input_ext = "${this.getFileFormat(inputPath)}"
    
    if input_ext == "blend":
        # Open blend file
        bpy.ops.wm.open_mainfile(filepath=input_path)
    elif input_ext == "fbx":
        bpy.ops.import_scene.fbx(filepath=input_path)
    elif input_ext == "obj":
        bpy.ops.import_scene.obj(filepath=input_path)
    elif input_ext == "dae":
        bpy.ops.wm.collada_import(filepath=input_path)
    elif input_ext == "3ds":
        bpy.ops.import_scene.autodesk_3ds(filepath=input_path)
    elif input_ext == "ply":
        bpy.ops.import_mesh.ply(filepath=input_path)
    elif input_ext == "stl":
        bpy.ops.import_mesh.stl(filepath=input_path)
    else:
        print(f"Unsupported input format: {input_ext}")
        sys.exit(1)
    
    # Export to target format
    target_format = "${targetFormat}"
    
    if target_format == "fbx":
        bpy.ops.export_scene.fbx(
            filepath=output_path,
            use_selection=False,
            global_scale=1.0,
            apply_unit_scale=True,
            apply_scale_options='FBX_SCALE_NONE',
            bake_space_transform=False,
            object_types={'MESH', 'ARMATURE'},
            use_mesh_modifiers=True,
            mesh_smooth_type='OFF',
            use_subsurf=False,
            use_mesh_edges=False,
            use_tspace=False,
            use_custom_props=False,
            add_leaf_bones=True,
            primary_bone_axis='Y',
            secondary_bone_axis='X',
            use_armature_deform_only=False,
            armature_nodetype='NULL',
            bake_anim=True,
            bake_anim_use_all_bones=True,
            bake_anim_use_nla_strips=True,
            bake_anim_use_all_actions=True,
            bake_anim_force_startend_keying=True,
            bake_anim_step=1.0,
            bake_anim_simplify_factor=1.0
        )
    elif target_format == "obj":
        bpy.ops.export_scene.obj(
            filepath=output_path,
            use_selection=False,
            use_animation=False,
            use_mesh_modifiers=True,
            use_edges=True,
            use_smooth_groups=False,
            use_smooth_groups_bitflags=False,
            use_normals=True,
            use_uvs=True,
            use_materials=True,
            use_triangles=False,
            use_nurbs=False,
            use_vertex_groups=False,
            use_blen_objects=True,
            group_by_object=False,
            group_by_material=False,
            keep_vertex_order=False,
            global_scale=1.0,
            path_mode='AUTO'
        )
    elif target_format == "dae":
        bpy.ops.wm.collada_export(
            filepath=output_path,
            apply_modifiers=True,
            export_mesh_type=0,
            selected=False,
            include_children=False,
            include_armatures=True,
            include_shapekeys=True,
            deform_bones_only=False,
            active_uv_only=False,
            include_uv_textures=True,
            include_material_textures=True,
            use_texture_copies=True,
            triangulate=False,
            use_object_instantiation=True,
            use_blender_profile=True,
            sort_by_name=False,
            export_transformation_type=0,
            open_sim=False,
            limit_precision=False,
            keep_bind_info=False
        )
    elif target_format == "ply":
        # PLY export (only works with mesh objects)
        bpy.ops.object.select_all(action='DESELECT')
        for obj in bpy.context.scene.objects:
            if obj.type == 'MESH':
                obj.select_set(True)
                bpy.context.view_layer.objects.active = obj
                bpy.ops.export_mesh.ply(
                    filepath=output_path,
                    use_ascii=False,
                    use_selection=True,
                    use_mesh_modifiers=True,
                    use_normals=True,
                    use_uv_coords=True,
                    use_colors=True,
                    global_scale=1.0
                )
                break
    elif target_format == "stl":
        # STL export (only works with mesh objects)
        bpy.ops.object.select_all(action='DESELECT')
        for obj in bpy.context.scene.objects:
            if obj.type == 'MESH':
                obj.select_set(True)
                bpy.context.view_layer.objects.active = obj
                bpy.ops.export_mesh.stl(
                    filepath=output_path,
                    use_selection=True,
                    global_scale=1.0,
                    use_mesh_modifiers=True,
                    ascii=False
                )
                break
    elif target_format == "gltf" or target_format == "glb":
        # glTF export
        export_format = "GLB" if target_format == "glb" else "GLTF_EMBEDDED"
        bpy.ops.export_scene.gltf(
            filepath=output_path,
            export_format=export_format,
            use_selection=False,
            use_visible=False,
            use_renderable=False,
            use_active_collection=False,
            export_extras=False,
            export_yup=True,
            export_apply=False,
            export_animations=True,
            export_frame_range=False,
            export_frame_step=1,
            export_force_sampling=True,
            export_nla_strips=True,
            export_def_bones=False,
            export_current_frame=False,
            export_skins=True,
            export_all_influences=False,
            export_morph=True,
            export_morph_normal=True,
            export_morph_tangent=False,
            export_lights=False,
            export_displacement=False,
            will_save_settings=False,
            export_copyright="",
            export_image_format='AUTO',
            export_texture_dir="",
            export_keep_originals=False,
            export_texcoords=True,
            export_normals=True,
            export_draco_mesh_compression_enable=False,
            export_draco_mesh_compression_level=6,
            export_draco_position_quantization=14,
            export_draco_normal_quantization=10,
            export_draco_texcoord_quantization=12,
            export_draco_color_quantization=10,
            export_draco_generic_quantization=12,
            export_tangents=False,
            export_materials='EXPORT',
            export_colors=True,
            use_mesh_edges=False,
            use_mesh_vertices=False,
            export_cameras=False
        )
    else:
        print(f"Unsupported target format: {target_format}")
        sys.exit(1)
    
    print(f"Conversion completed: {output_path}")
    
except Exception as e:
    print(f"Conversion error: {str(e)}")
    sys.exit(1)
`;

        return script;
    }

    generateOutputPath(inputPath, targetFormat) {
        const inputDir = path.dirname(inputPath);
        const baseName = path.basename(inputPath, path.extname(inputPath));
        return path.join(inputDir, `${baseName}_converted.${targetFormat}`);
    }

    getFileFormat(filePath) {
        return path.extname(filePath).toLowerCase().substring(1);
    }

    isFormatSupported(format, type = 'input') {
        return this.supportedFormats[type].includes(format.toLowerCase());
    }

    getSupportedFormats() {
        return this.supportedFormats;
    }

    async isBlenderAvailable() {
        return new Promise((resolve) => {
            const testProcess = spawn(this.blenderPath, ['--version'], {
                stdio: ['pipe', 'pipe', 'pipe']
            });

            testProcess.on('close', (code) => {
                resolve(code === 0);
            });

            testProcess.on('error', () => {
                resolve(false);
            });
        });
    }

    async convertBatch(files, targetFormat, options = {}) {
        const results = [];
        
        for (const file of files) {
            try {
                const convertedPath = await this.convert(file, targetFormat, options);
                results.push({
                    input: file,
                    output: convertedPath,
                    success: true
                });
            } catch (error) {
                results.push({
                    input: file,
                    output: null,
                    success: false,
                    error: error.message
                });
            }
        }
        
        return results;
    }

    // Advanced conversion options
    async convertWithOptions(inputPath, targetFormat, conversionOptions = {}) {
        const defaultOptions = {
            scale: 1.0,
            applyModifiers: true,
            includeAnimations: true,
            includeTextures: true,
            triangulate: false,
            exportNormals: true,
            exportUVs: true,
            exportColors: true
        };

        const options = { ...defaultOptions, ...conversionOptions };
        return await this.convert(inputPath, targetFormat, options);
    }

    // Utility methods for format-specific optimizations
    async optimizeForGameEngine(inputPath, engine = 'unity') {
        try {
            const optimizations = {
                unity: {
                    format: 'fbx',
                    scale: 1.0,
                    triangulate: true,
                    applyModifiers: true,
                    includeAnimations: true
                },
                unreal: {
                    format: 'fbx',
                    scale: 100.0, // Unreal uses centimeters
                    triangulate: true,
                    applyModifiers: true,
                    includeAnimations: true
                },
                godot: {
                    format: 'dae',
                    scale: 1.0,
                    triangulate: false,
                    applyModifiers: true,
                    includeAnimations: true
                }
            };

            const config = optimizations[engine];
            if (!config) {
                throw new Error(`Unsupported game engine: ${engine}`);
            }

            return await this.convertWithOptions(inputPath, config.format, config);
        } catch (error) {
            console.error('Game engine optimization failed:', error);
            throw error;
        }
    }

    async optimizeFor3DPrinting(inputPath) {
        try {
            return await this.convertWithOptions(inputPath, 'stl', {
                scale: 1.0,
                applyModifiers: true,
                triangulate: true,
                includeAnimations: false,
                includeTextures: false,
                exportNormals: false,
                exportUVs: false,
                exportColors: false
            });
        } catch (error) {
            console.error('3D printing optimization failed:', error);
            throw error;
        }
    }

    async getFileInfo(filePath) {
        try {
            const stats = await fs.stat(filePath);
            const format = this.getFileFormat(filePath);
            
            return {
                path: filePath,
                size: stats.size,
                format: format,
                name: path.basename(filePath),
                modified: stats.mtime,
                isSupported: this.isFormatSupported(format, 'input')
            };
        } catch (error) {
            throw new Error(`Failed to get file info: ${error.message}`);
        }
    }

    async validateFile(filePath) {
        try {
            const fileInfo = await this.getFileInfo(filePath);
            
            if (!fileInfo.isSupported) {
                return {
                    valid: false,
                    error: `Unsupported file format: ${fileInfo.format}`
                };
            }

            if (fileInfo.size === 0) {
                return {
                    valid: false,
                    error: 'File is empty'
                };
            }

            // Additional format-specific validation could be added here
            
            return {
                valid: true,
                fileInfo
            };
        } catch (error) {
            return {
                valid: false,
                error: error.message
            };
        }
    }

    async getConversionEstimate(inputPath, targetFormat) {
        try {
            const fileInfo = await this.getFileInfo(inputPath);
            
            // Rough time estimates based on file size and complexity
            const sizeInMB = fileInfo.size / (1024 * 1024);
            let estimatedTimeSeconds = Math.max(10, sizeInMB * 2); // Minimum 10 seconds
            
            // Format-specific adjustments
            if (targetFormat === 'fbx' && fileInfo.format === 'blend') {
                estimatedTimeSeconds *= 1.2; // FBX export is slower
            } else if (targetFormat === 'gltf' || targetFormat === 'glb') {
                estimatedTimeSeconds *= 1.5; // glTF export can be complex
            }
            
            return {
                estimatedTimeSeconds: Math.round(estimatedTimeSeconds),
                inputSize: fileInfo.size,
                complexity: sizeInMB > 50 ? 'high' : sizeInMB > 10 ? 'medium' : 'low'
            };
        } catch (error) {
            return {
                estimatedTimeSeconds: 30,
                inputSize: 0,
                complexity: 'unknown',
                error: error.message
            };
        }
    }
}

module.exports = FileConverter;
